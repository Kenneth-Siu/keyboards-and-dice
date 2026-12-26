import { execFileSync, spawnSync } from "node:child_process";
import { closeSync, cpSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

export const SITE = "site";
export const MAIN = "main";
export const UPDATE = "update";
export const PACKAGE_FILES = ["package.json", "package-lock.json", ".npmrc"];

const COMMAND_TIMEOUT_MS = 600_000;
const RUN_SEALED_SCRIPT = path.join(import.meta.dirname, "runSealed.py");
const BREAK_OUT_SCRIPT = path.join(import.meta.dirname, "tryToBreakOut.js");

export function copyNewestMain(workFolder) {
    for (const folder of [SITE, MAIN, UPDATE]) {
        rmSync(path.join(workFolder, folder), { recursive: true, force: true });
    }
    execFileSync("git", ["fetch", "--quiet", "origin", "main"]);
    const commit = execFileSync("git", ["rev-parse", "FETCH_HEAD"], { encoding: "utf8" }).trim();
    const siteFolder = path.join(workFolder, SITE);
    mkdirSync(siteFolder, { recursive: true });
    const archiveFile = path.join(workFolder, "site.tar");
    execFileSync("git", ["archive", "--output", archiveFile, commit]);
    execFileSync("tar", ["-xf", archiveFile, "-C", siteFolder]);
    rmSync(archiveFile);
    for (const folder of [MAIN, UPDATE]) {
        mkdirSync(path.join(workFolder, folder));
        for (const file of PACKAGE_FILES) {
            cpSync(path.join(siteFolder, file), path.join(workFolder, folder, file));
        }
    }
    return commit;
}

export function makeSealedCopy(workFolder, copyName) {
    const copyFolder = path.join(workFolder, "copies", copyName);
    rmSync(copyFolder, { recursive: true, force: true });
    mkdirSync(path.dirname(copyFolder), { recursive: true });
    cpSync(path.join(workFolder, SITE), copyFolder, { recursive: true });
    for (const file of PACKAGE_FILES) {
        cpSync(path.join(workFolder, copyName, file), path.join(copyFolder, file));
    }
    execFileSync("npm", ["ci", "--ignore-scripts"], { cwd: copyFolder, stdio: "pipe", timeout: COMMAND_TIMEOUT_MS });
    checkCopyIsSealed(copyFolder);
    return copyFolder;
}

function checkCopyIsSealed(copyFolder) {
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

export function listFilesInCopy(copyFolder, folder) {
    const folderNames = folder.split("/");
    for (const depth of folderNames.keys()) {
        const folderOnTheWay = path.join(copyFolder, ...folderNames.slice(0, depth + 1));
        if (!lstatSync(folderOnTheWay).isDirectory()) {
            throw new Error(`${folderOnTheWay} isn't an ordinary folder, so it can't be read safely.`);
        }
    }
    return listFilesBelow(path.join(copyFolder, folder)).map((file) =>
        path.relative(path.join(copyFolder, folder), file),
    );
}

function listFilesBelow(folder) {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const entryPath = path.join(folder, entry.name);
        if (entry.isDirectory()) {
            return listFilesBelow(entryPath);
        }
        if (!entry.isFile()) {
            throw new Error(`${entryPath} isn't an ordinary file, so it can't be read safely.`);
        }
        return [entryPath];
    });
}
