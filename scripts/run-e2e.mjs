import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const CLIENT_DIR = path.join(ROOT_DIR, "client");
const SERVER_ENTRY = path.join(ROOT_DIR, "server/dist/index.js");
const CLIENT_DIST_INDEX = path.join(CLIENT_DIR, "dist/index.html");
const SOURCE_DB_PATH = path.join(ROOT_DIR, "server/db.json");
const OPENAPI_PATH = path.join(ROOT_DIR, "api/openapi.yaml");
const PLAYWRIGHT_CONFIG = path.join(ROOT_DIR, "e2e/playwright.config.ts");
const BIN_EXT = process.platform === "win32" ? ".cmd" : "";
const VITE_BIN = path.join(CLIENT_DIR, "node_modules/.bin", `vite${BIN_EXT}`);
const PLAYWRIGHT_BIN = path.join(ROOT_DIR, "node_modules/.bin", `playwright${BIN_EXT}`);
const HOST = "127.0.0.1";
const READY_TIMEOUT_MS = 15_000;
const POLL_INTERVAL_MS = 100;

function ensureWorkspaceBuilt() {
    if (process.env.E2E_SKIP_BUILD !== "1") {
        execFileSync("pnpm", ["build"], {
            cwd: ROOT_DIR,
            stdio: "inherit",
        });
    }

    if (!fs.existsSync(SERVER_ENTRY)) {
        throw new Error(`Expected compiled server entrypoint at ${SERVER_ENTRY}`);
    }

    if (!fs.existsSync(CLIENT_DIST_INDEX)) {
        throw new Error(`Expected built client entrypoint at ${CLIENT_DIST_INDEX}`);
    }
}

function openEphemeralProbe() {
    return new Promise((resolve, reject) => {
        const probe = net.createServer();
        probe.unref();
        probe.on("error", reject);
        probe.listen(0, HOST, () => {
            const address = probe.address();
            if (!address || typeof address === "string") {
                probe.close(() => reject(new Error("Failed to resolve ephemeral TCP port")));
                return;
            }
            resolve({ probe, port: address.port });
        });
    });
}

function closeProbe(probe) {
    return new Promise((resolve, reject) => {
        probe.close((err) => {
            if (err) {
                reject(err);
                return;
            }
            resolve();
        });
    });
}

async function getTwoFreePorts() {
    const first = await openEphemeralProbe();
    try {
        const second = await openEphemeralProbe();
        await Promise.all([closeProbe(first.probe), closeProbe(second.probe)]);
        return [first.port, second.port];
    } catch (error) {
        await closeProbe(first.probe);
        throw error;
    }
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function isUrlReady(url) {
    try {
        const response = await fetch(url);
        return response.ok;
    } catch {
        return false;
    }
}

async function waitForReady(url, child, label, getStderr) {
    const deadline = Date.now() + READY_TIMEOUT_MS;

    while (Date.now() < deadline) {
        if (child.exitCode !== null) {
            const stderr = getStderr();
            if (stderr) {
                console.error(stderr);
            }
            throw new Error(`${label} exited prematurely with code ${child.exitCode}`);
        }
        if (await isUrlReady(url)) {
            return;
        }
        await delay(POLL_INTERVAL_MS);
    }

    const stderr = getStderr();
    if (stderr) {
        console.error(stderr);
    }
    throw new Error(`Timed out waiting for ${label} at ${url}`);
}

function captureStderr(child) {
    let buffer = "";
    child.stderr.on("data", (chunk) => {
        buffer += chunk.toString();
    });
    return () => buffer.trim();
}

function spawnServerProcess(port, tempDbPath) {
    const child = spawn(process.execPath, [SERVER_ENTRY], {
        cwd: ROOT_DIR,
        stdio: ["ignore", "pipe", "pipe"],
        env: {
            ...process.env,
            HOST,
            PORT: String(port),
            DB_PATH: tempDbPath,
            OPENAPI_PATH,
            NODE_ENV: "test",
        },
    });

    return { child, getStderr: captureStderr(child) };
}

function spawnClientPreviewProcess(clientPort, serverBaseUrl) {
    const child = spawn(VITE_BIN, ["preview", "--host", HOST, "--port", String(clientPort), "--strictPort"], {
        cwd: CLIENT_DIR,
        stdio: ["ignore", "pipe", "pipe"],
        env: {
            ...process.env,
            API_PROXY_TARGET: serverBaseUrl,
            NO_UPDATE_NOTIFIER: "1",
        },
    });

    return { child, getStderr: captureStderr(child) };
}

function runPlaywrightSuite(clientBaseUrl) {
    return new Promise((resolve, reject) => {
        const runner = spawn(PLAYWRIGHT_BIN, ["test", "-c", PLAYWRIGHT_CONFIG], {
            cwd: ROOT_DIR,
            stdio: "inherit",
            env: {
                ...process.env,
                E2E_BASE_URL: clientBaseUrl,
                NO_UPDATE_NOTIFIER: "1",
            },
        });

        runner.on("error", reject);
        runner.on("close", (code) => {
            resolve(code ?? 1);
        });
    });
}

async function stopProcess(child) {
    if (!child || child.exitCode !== null) {
        return;
    }

    const exited = new Promise((resolve) => {
        child.once("exit", resolve);
    });

    child.kill("SIGTERM");
    const timedOut = await Promise.race([exited.then(() => false), delay(3000).then(() => true)]);

    if (timedOut && child.exitCode === null) {
        child.kill("SIGKILL");
        await exited;
    }
}

async function main() {
    ensureWorkspaceBuilt();

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "todo-e2e-"));
    const tempDbPath = path.join(tempDir, "db.json");
    fs.copyFileSync(SOURCE_DB_PATH, tempDbPath);

    let serverProcess = null;
    let clientProcess = null;

    try {
        const [serverPort, clientPort] = await getTwoFreePorts();
        const serverBaseUrl = `http://${HOST}:${serverPort}`;
        const clientBaseUrl = `http://${HOST}:${clientPort}`;

        const spawnedServer = spawnServerProcess(serverPort, tempDbPath);
        serverProcess = spawnedServer.child;
        await waitForReady(`${serverBaseUrl}/health`, serverProcess, "API server", spawnedServer.getStderr);

        const spawnedClient = spawnClientPreviewProcess(clientPort, serverBaseUrl);
        clientProcess = spawnedClient.child;
        await waitForReady(`${clientBaseUrl}/`, clientProcess, "Vite preview", spawnedClient.getStderr);

        const exitCode = await runPlaywrightSuite(clientBaseUrl);
        if (exitCode !== 0) {
            process.exitCode = exitCode;
        }
    } finally {
        await stopProcess(clientProcess);
        await stopProcess(serverProcess);
        fs.rmSync(tempDir, { recursive: true, force: true });
    }
}

main().catch((error) => {
    console.error("E2E runner failed:", error instanceof Error ? error.message : error);
    process.exit(1);
});
