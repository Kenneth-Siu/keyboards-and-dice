import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const NPM_TIMEOUT_MS = 120_000;
const MAX_OUTPUT_BYTES = 100_000_000;
const DAY_MS = 86_400_000;
const ADVISORIES_ADDRESS = "https://registry.npmjs.org/-/npm/v1/security/advisories/bulk";
const NPM_PROGRAM =
    process.env.npm_execpath ?? path.join(process.execPath, "../../lib/node_modules/npm/bin/npm-cli.js");
const LOCK_FILE_ONLY_FLAGS = ["--package-lock-only", "--ignore-scripts", "--no-fund", "--no-audit"];
const NO_VALID_VERSIONS_CODES = ["ERESOLVE", "ETARGET", "EOVERRIDE", "ENOVERSIONS"];

export const requireFromNpm = createRequire(NPM_PROGRAM);
export const semver = requireFromNpm("semver");

export class LockFileError extends Error {}

export function runNpm(folder, npmArguments) {
    return execFileSync("npm", npmArguments, {
        cwd: folder,
        encoding: "utf8",
        timeout: NPM_TIMEOUT_MS,
        maxBuffer: MAX_OUTPUT_BYTES,
        stdio: ["ignore", "pipe", "pipe"],
    });
}

export function changeLockFile(folder, npmArguments) {
    try {
        runNpm(folder, [...npmArguments, ...LOCK_FILE_ONLY_FLAGS]);
    } catch (error) {
        const reason = explainUnsolvable(error);
        throw reason ? new LockFileError(reason, { cause: error }) : error;
    }
}

export function explainUnsolvable({ code, stderr = "" }) {
    if (code === "ETIMEDOUT") {
        return `npm didn't finish in ${NPM_TIMEOUT_MS / 1000} seconds`;
    }
    const npmCode = stderr.match(/^npm error code (\S+)/m)?.[1];
    if (NO_VALID_VERSIONS_CODES.includes(npmCode)) {
        const details = stderr.match(/^npm error (?!code )(.+)/m)?.[1];
        return `npm can't find versions that fit together: ${details ?? npmCode}`;
    }
    return undefined;
}

export function readJson(folder, file) {
    return JSON.parse(readFileSync(path.join(folder, file), "utf8"));
}

export function readMinAgeDays(folder) {
    return parseMinAgeDays(runNpm(folder, ["config", "get", "min-release-age"]));
}

export function parseMinAgeDays(npmOutput) {
    const minAgeDays = Number(npmOutput);
    if (!(minAgeDays > 0)) {
        throw new Error(
            `min-release-age in .npmrc is "${npmOutput.trim()}", so nothing would hold back a version that's only days old.`,
        );
    }
    return minAgeDays;
}

export function isOldEnough(publishDate, minAgeDays) {
    return Date.now() - Date.parse(publishDate) >= minAgeDays * DAY_MS;
}

export function readAudit(folder) {
    return parseAudit(runAudit(folder), readJson(folder, "package-lock.json"));
}

function runAudit(folder) {
    try {
        return runNpm(folder, ["audit", "--json"]);
    } catch (error) {
        const hasAuditOutput = error.status === 1 && Boolean(error.stdout);
        if (hasAuditOutput) {
            return error.stdout;
        }
        throw error;
    }
}

export function parseAudit(auditOutput, { packages }) {
    const { vulnerabilities } = JSON.parse(auditOutput);
    if (!vulnerabilities) {
        throw new Error(`npm audit gave no list of faults. It said: ${auditOutput}`);
    }
    return {
        faults: Object.values(vulnerabilities).flatMap((vulnerability) => listFaults(vulnerability, packages)),
        findDependents: (packageName) => [...collectDependents(packageName, vulnerabilities)],
    };
}

function listFaults({ name, nodes, via }, packages) {
    const versions = [...new Set(nodes.map((packagePath) => packages[packagePath].version))];
    const advisories = via.filter((cause) => typeof cause === "object");
    return versions.flatMap((version) =>
        advisories
            .filter(({ range }) => isInRange(version, range))
            .map(({ title, severity, url }) => ({ packageName: name, version, title, severity, url })),
    );
}

function collectDependents(packageName, vulnerabilities, foundNames = new Set()) {
    for (const dependentName of vulnerabilities[packageName]?.effects ?? []) {
        if (!foundNames.has(dependentName)) {
            foundNames.add(dependentName);
            collectDependents(dependentName, vulnerabilities, foundNames);
        }
    }
    return foundNames;
}

export function isInRange(version, range) {
    return semver.satisfies(version, range, { includePrerelease: true });
}

export function readPublishDatesByVersion(folder, packageName) {
    const { versions, time } = JSON.parse(runNpm(folder, ["view", packageName, "versions", "time", "--json"]));
    return Object.fromEntries([versions].flat().map((version) => [version, time[version]]));
}

export async function fetchFaultyRanges(packageName, versions) {
    const response = await fetch(ADVISORIES_ADDRESS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [packageName]: versions }),
        signal: AbortSignal.timeout(NPM_TIMEOUT_MS),
    });
    if (!response.ok) {
        throw new Error(`npm's list of faults answered ${response.status} for ${packageName}.`);
    }
    const advisories = (await response.json())[packageName] ?? [];
    return advisories.map(({ vulnerable_versions }) => vulnerable_versions);
}
