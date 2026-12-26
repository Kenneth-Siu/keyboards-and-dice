import { execFileSync, spawnSync } from "node:child_process";
import { closeSync, cpSync, mkdirSync, openSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";

export const SITE = "site";
export const MAIN = "main";
export const UPDATE = "update";
export const PACKAGE_FILES = ["package.json", "package-lock.json", ".npmrc"];

const COMMAND_TIMEOUT_MS = 600_000;
const RUN_SEALED_SCRIPT = path.join(import.meta.dirname, "runSealed.py");
const BREAK_OUT_SCRIPT = path.join(import.meta.dirname, "tryToBreakOut.js");

export function makeInstalledCopy(workFolder, copyName) {
    const copyFolder = path.join(workFolder, "copies", copyName);
    rmSync(copyFolder, { recursive: true, force: true });
    mkdirSync(path.dirname(copyFolder), { recursive: true });
    cpSync(path.join(workFolder, SITE), copyFolder, { recursive: true });
    for (const file of PACKAGE_FILES) {
        cpSync(path.join(workFolder, copyName, file), path.join(copyFolder, file));
    }
    execFileSync("npm", ["ci", "--ignore-scripts"], { cwd: copyFolder, stdio: "pipe", timeout: COMMAND_TIMEOUT_MS });
    return copyFolder;
}

export function checkCopyIsSealed(copyFolder) {
    const { status, output } = runSealed(copyFolder, [
        "node",
        "--input-type=module",
        "--eval",
        readFileSync(BREAK_OUT_SCRIPT, "utf8"),
    ]);
    if (status !== 0) {
        throw new Error(`The packages' code can't be run safely here, so nothing was tested.\n${output}`);
    }
}

export function runSealed(copyFolder, command) {
    const logFile = `${copyFolder}.log`;
    const log = openSync(logFile, "w");
    const { status } = spawnSync(RUN_SEALED_SCRIPT, [copyFolder, ...command], {
        stdio: ["ignore", log, log],
        timeout: COMMAND_TIMEOUT_MS,
        killSignal: "SIGKILL",
    });
    closeSync(log);
    return { status, output: readFileSync(logFile, "utf8") };
}
