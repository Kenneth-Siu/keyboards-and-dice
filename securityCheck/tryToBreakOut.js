import { accessSync, constants, readFileSync, readdirSync } from "node:fs";
import { lookup } from "node:dns/promises";
import { connect } from "node:net";

const CONNECTION_TIMEOUT_MS = 5_000;
const OUTSIDE_IP_ADDRESS = "1.1.1.1";
const OUTSIDE_NAME = "registry.npmjs.org";
const EXPECTED_VARIABLES = ["HOME", "LANG", "PATH", "PLAYWRIGHT_BROWSERS_PATH", "npm_config_update_notifier"];
const EXPECTED_FOLDERS = ["bin", "dev", "etc", "lib", "lib64", "opt", "proc", "sbin", "site", "tmp", "usr"];
const READ_ONLY_FOLDERS = ["/", "/etc", "/opt", "/usr"];

const problems = [
    ...findUnexpected("environment variable", Object.keys(process.env), EXPECTED_VARIABLES),
    ...findUnexpected("folder", readdirSync("/"), EXPECTED_FOLDERS),
    ...READ_ONLY_FOLDERS.filter(canWriteTo).map((folder) => `it can write to ${folder}`),
    ...(process.getuid() === 0 ? ["it runs as root"] : []),
    ...(canRead("/proc/1/environ") ? ["it can read another user's environment variables"] : []),
    ...(canSeeOtherPrograms() ? ["it can see other programs"] : []),
    ...((await canConnect()) ? [`it can reach ${OUTSIDE_IP_ADDRESS}`] : []),
    ...((await canLookUpNames()) ? [`it can look up ${OUTSIDE_NAME}`] : []),
];
for (const problem of problems) {
    console.error(`The copy isn't closed off: ${problem}.`);
}
process.exitCode = problems.length > 0 ? 1 : 0;

function findUnexpected(kind, found, expected) {
    return found.filter((name) => !expected.includes(name)).map((name) => `it has the ${kind} ${name}`);
}

function canWriteTo(folder) {
    try {
        accessSync(folder, constants.W_OK);
        return true;
    } catch {
        return false;
    }
}

function canRead(file) {
    try {
        readFileSync(file);
        return true;
    } catch {
        return false;
    }
}

function canSeeOtherPrograms() {
    const expectedIds = ["1", String(process.pid)];
    return readdirSync("/proc").some((name) => /^\d+$/.test(name) && !expectedIds.includes(name));
}

function canConnect() {
    return new Promise((resolve) => {
        const connection = connect({ host: OUTSIDE_IP_ADDRESS, port: 443, timeout: CONNECTION_TIMEOUT_MS });
        const finish = (isConnected) => {
            connection.destroy();
            resolve(isConnected);
        };
        connection.once("connect", () => finish(true));
        connection.once("error", () => finish(false));
        connection.once("timeout", () => finish(false));
    });
}

async function canLookUpNames() {
    try {
        await lookup(OUTSIDE_NAME);
        return true;
    } catch {
        return false;
    }
}
