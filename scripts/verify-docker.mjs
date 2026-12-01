import { execFileSync, spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const FORBIDDEN_PATH_PATTERN = /(^|\/)(\.agents|\.plans|\.personal|AGENTS\.md|CLAUDE\.md)(\/|$)/;

function runCommand(command, args) {
    execFileSync(command, args, {
        cwd: ROOT_DIR,
        stdio: "inherit",
    });
}

function captureCommand(command, args) {
    return execFileSync(command, args, {
        cwd: ROOT_DIR,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
    }).trim();
}

function collectPortViolations(serviceName, ports) {
    const violations = [];
    for (const port of ports) {
        if (port.host_ip !== "127.0.0.1") {
            violations.push(
                `${serviceName}: published port ${port.published}->${port.target} binds "${port.host_ip ?? "0.0.0.0"}"`
            );
        }
    }
    return violations;
}

function assertLoopbackPorts() {
    const rawConfig = captureCommand("docker", ["compose", "config", "--format", "json"]);
    const config = JSON.parse(rawConfig);
    const services = Object.entries(config.services ?? {});
    const violations = [];
    let publishedCount = 0;

    for (const [serviceName, serviceConfig] of services) {
        const ports = Array.isArray(serviceConfig.ports) ? serviceConfig.ports : [];
        publishedCount += ports.length;
        violations.push(...collectPortViolations(serviceName, ports));
    }

    if (publishedCount === 0) {
        throw new Error("Expected compose.yaml to define loopback published ports, found none.");
    }
    if (violations.length > 0) {
        throw new Error(`Non-loopback port bindings detected:\n  - ${violations.join("\n  - ")}`);
    }

    console.log(`Loopback port check passed (${publishedCount} published ports bound to 127.0.0.1).`);
}

function assertNonRootUser(imageRef) {
    const user = captureCommand("docker", ["inspect", "--format", "{{.Config.User}}", imageRef]);
    const normalized = user.trim();
    if (!normalized || normalized === "root" || normalized === "0" || normalized.startsWith("0:")) {
        throw new Error(`Image ${imageRef} runs as root (Config.User="${normalized}").`);
    }
    console.log(`Non-root check passed for ${imageRef} (USER=${normalized}).`);
}

function listExportedPaths(containerId) {
    return new Promise((resolve, reject) => {
        const exporter = spawn("docker", ["export", containerId], { stdio: ["ignore", "pipe", "pipe"] });
        const lister = spawn("tar", ["-tf", "-"], { stdio: ["pipe", "pipe", "pipe"] });
        let stdout = "";
        let stderr = "";

        exporter.stdout.pipe(lister.stdin);
        exporter.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        lister.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        lister.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });

        exporter.on("error", reject);
        lister.on("error", reject);

        const exporterDone = new Promise((res) => exporter.once("close", res));
        const listerDone = new Promise((res) => lister.once("close", res));

        Promise.all([exporterDone, listerDone]).then(([exportCode, tarCode]) => {
            if (exportCode !== 0 || tarCode !== 0) {
                reject(new Error(`Failed to inspect ${containerId}: ${stderr.trim()}`));
                return;
            }
            resolve(stdout.split("\n").filter(Boolean));
        });
    });
}

async function assertNoLeakedFiles(imageRef) {
    const containerId = captureCommand("docker", ["create", imageRef]);
    try {
        const paths = await listExportedPaths(containerId);
        const leaked = paths.filter((entry) => FORBIDDEN_PATH_PATTERN.test(entry));
        if (leaked.length > 0) {
            throw new Error(`Forbidden files leaked into ${imageRef}:\n  - ${leaked.join("\n  - ")}`);
        }
        console.log(`Layer leak audit passed for ${imageRef} (${paths.length} filesystem entries scanned).`);
    } finally {
        captureCommand("docker", ["rm", "-f", containerId]);
    }
}

async function fetchOk(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Expected 2xx from ${url}, received HTTP ${response.status}`);
    }
    return response;
}

async function verifyLiveEndpoints() {
    const healthRes = await fetchOk("http://127.0.0.1:3000/health");
    const healthJson = await healthRes.json();
    if (healthJson?.status !== "ok") {
        throw new Error(`Unexpected /health payload: ${JSON.stringify(healthJson)}`);
    }

    const clientRes = await fetchOk("http://127.0.0.1:8080/");
    const clientHtml = await clientRes.text();
    if (!clientHtml.toLowerCase().includes("<!doctype html>")) {
        throw new Error("Expected HTML document from http://127.0.0.1:8080/");
    }
    if (clientRes.headers.get("x-content-type-options") !== "nosniff") {
        throw new Error("Missing expected X-Content-Type-Options: nosniff header on client response.");
    }
    if (clientRes.headers.get("x-frame-options") !== "SAMEORIGIN") {
        throw new Error("Missing expected X-Frame-Options: SAMEORIGIN header on client response.");
    }

    const itemsRes = await fetchOk("http://127.0.0.1:8080/items");
    const itemsJson = await itemsRes.json();
    if (!Array.isArray(itemsJson) || itemsJson.length === 0) {
        throw new Error(`Expected non-empty JSON array from /items proxy, got: ${JSON.stringify(itemsJson)}`);
    }

    const docsRes = await fetchOk("http://127.0.0.1:8080/docs/");
    const docsHtml = await docsRes.text();
    if (!docsHtml.toLowerCase().includes("swagger-ui")) {
        throw new Error("Expected Swagger UI HTML from http://127.0.0.1:8080/docs/");
    }

    console.log(
        `Live Compose smoke checks passed (/health ok, client HTML ok, /items returned ${itemsJson.length} seeded items, /docs/ Swagger UI ok).`
    );
}

async function main() {
    assertLoopbackPorts();

    if (process.env.DOCKER_SKIP_BUILD !== "1") {
        runCommand("docker", ["compose", "build"]);
    }

    const images = captureCommand("docker", ["compose", "config", "--images"])
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

    if (images.length === 0) {
        throw new Error("No Compose images found to verify.");
    }

    for (const imageRef of images) {
        assertNonRootUser(imageRef);
        await assertNoLeakedFiles(imageRef);
    }

    try {
        runCommand("docker", ["compose", "up", "-d", "--wait"]);
        await verifyLiveEndpoints();
    } finally {
        runCommand("docker", ["compose", "down", "--remove-orphans", "-v"]);
    }
}

main().catch((error) => {
    console.error("Docker verification failed:", error instanceof Error ? error.message : error);
    process.exit(1);
});
