import { execFileSync } from "node:child_process";

const ALLOWED_LICENSES = new Set([
    "MIT",
    "ISC",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "Apache-2.0",
    "0BSD",
    "CC0-1.0",
    "CC-BY-4.0",
    "BlueOak-1.0.0",
    "Python-2.0",
    "Unlicense",
]);

function isLicenseExpressionAllowed(expression) {
    const cleaned = expression.replace(/[()]/g, "").trim();
    if (!cleaned || cleaned.toUpperCase() === "UNKNOWN") {
        return false;
    }

    const orBranches = cleaned.split(/\s+OR\s+/i);
    return orBranches.some((branch) => {
        const andTerms = branch.split(/\s+AND\s+/i).map((term) => term.trim());
        return andTerms.every((term) => ALLOWED_LICENSES.has(term));
    });
}

function runLicenseAudit() {
    const raw = execFileSync("pnpm", ["-r", "licenses", "list", "--prod", "--json"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
    });
    const grouped = JSON.parse(raw);
    const violations = [];
    const summaryParts = [];
    let totalPackages = 0;

    for (const [licenseExpr, packages] of Object.entries(grouped)) {
        totalPackages += packages.length;
        summaryParts.push(`${licenseExpr}: ${packages.length}`);

        if (isLicenseExpressionAllowed(licenseExpr)) {
            continue;
        }

        for (const pkg of packages) {
            const versions = Array.isArray(pkg.versions) ? pkg.versions.join(", ") : "unknown";
            violations.push(`${pkg.name}@${versions} (${licenseExpr})`);
        }
    }

    if (totalPackages === 0) {
        console.error("License audit failed: zero production packages were inspected.");
        process.exit(1);
    }

    if (violations.length > 0) {
        console.error("License audit failed. Disallowed or unknown production licenses found:");
        for (const item of violations) {
            console.error(`  - ${item}`);
        }
        process.exit(1);
    }

    console.log(`License audit passed: ${totalPackages} production packages (${summaryParts.join(", ")}).`);
}

runLicenseAudit();
