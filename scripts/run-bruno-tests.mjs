import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const SERVER_ENTRY = path.join(ROOT_DIR, "server/dist/index.js");
const SOURCE_DB_PATH = path.join(ROOT_DIR, "server/db.json");
const OPENAPI_PATH = path.join(ROOT_DIR, "api/openapi.yaml");
const BRUNO_DIR = path.join(ROOT_DIR, "api/bruno");
const BRUNO_BIN = path.join(ROOT_DIR, "node_modules/.bin", process.platform === "win32" ? "bru.cmd" : "bru");
const HOST = "127.0.0.1";
const HEALTH_TIMEOUT_MS = 10_000;
const HEALTH_POLL_MS = 100;

function ensureServerBuilt() {
    execFileSync("pnpm", ["--filter", "@datamole/react-assignment-server", "build"], {
        cwd: ROOT_DIR,
        stdio: "inherit",
    });

    if (!fs.existsSync(SERVER_ENTRY)) {
        throw new Error(`Expected compiled server entrypoint at ${SERVER_ENTRY}`);
    }
}

function getFreePort() {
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
            const { port } = address;
            probe.close((closeErr) => {
                if (closeErr) {
                    reject(closeErr);
                    return;
                }
                resolve(port);
            });
        });
    });
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function isHealthReady(healthUrl) {
    try {
        const response = await fetch(healthUrl);
        return response.ok;
    } catch {
        return false;
    }
}

async function waitForHealth(baseUrl, child) {
    const deadline = Date.now() + HEALTH_TIMEOUT_MS;
    const healthUrl = `${baseUrl}/health`;

    while (Date.now() < deadline) {
        if (child.exitCode !== null) {
            throw new Error(`Server exited prematurely with code ${child.exitCode}`);
        }
        if (await isHealthReady(healthUrl)) {
            return;
        }
        await delay(HEALTH_POLL_MS);
    }

    throw new Error(`Timed out waiting for server health at ${healthUrl}`);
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

    let stderrBuffer = "";
    child.stderr.on("data", (chunk) => {
        stderrBuffer += chunk.toString();
    });

    return { child, getStderr: () => stderrBuffer.trim() };
}

function runBrunoCollection(baseUrl) {
    return new Promise((resolve, reject) => {
        const runner = spawn(BRUNO_BIN, ["run", "--env", "local", "--env-var", `baseUrl=${baseUrl}`], {
            cwd: BRUNO_DIR,
            stdio: "inherit",
            env: {
                ...process.env,
                NO_UPDATE_NOTIFIER: "1",
            },
        });

        runner.on("error", reject);
        runner.on("close", (code) => {
            resolve(code ?? 1);
        });
    });
}

async function stopServer(child) {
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

async function waitForServerOrLogStderr(baseUrl, child, getStderr) {
    try {
        await waitForHealth(baseUrl, child);
    } catch (error) {
        const stderr = getStderr();
        if (stderr) {
            console.error(stderr);
        }
        throw error;
    }
}

async function main() {
    ensureServerBuilt();

    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "todo-bruno-"));
    const tempDbPath = path.join(tempDir, "db.json");
    fs.copyFileSync(SOURCE_DB_PATH, tempDbPath);

    let serverProcess = null;

    try {
        const port = await getFreePort();
        const baseUrl = `http://${HOST}:${port}`;
        const spawned = spawnServerProcess(port, tempDbPath);
        serverProcess = spawned.child;

        await waitForServerOrLogStderr(baseUrl, serverProcess, spawned.getStderr);

        const exitCode = await runBrunoCollection(baseUrl);
        if (exitCode !== 0) {
            process.exitCode = exitCode;
        }
    } finally {
        await stopServer(serverProcess);
        fs.rmSync(tempDir, { recursive: true, force: true });
    }
}

main().catch((error) => {
    console.error("Bruno contract runner failed:", error instanceof Error ? error.message : error);
    process.exit(1);
});
