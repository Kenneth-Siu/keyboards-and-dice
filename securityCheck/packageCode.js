import { spawnSync } from "node:child_process";
import { existsSync, globSync, lstatSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { readJson, requireFromNpm } from "./npm.js";

const MAX_DIFF_BYTES = 500_000_000;
const INSTALL_SCRIPTS = ["preinstall", "install", "postinstall"];

// Unpack with npm's own code: a harmful package can be built so that other programs, such as tar, see different files.
export async function unpackPackage({ name, version, resolved, integrity }, folder, cacheFolder) {
    await requireFromNpm("pacote").extract(resolved, folder, { integrity, cache: cacheFolder });
    const packageJson = readJson(folder, "package.json");
    if (packageJson.name !== name || packageJson.version !== version) {
        throw new Error(`${name} ${version} calls itself ${packageJson.name} ${packageJson.version}.`);
    }
}

export function findInstallScripts(folder) {
    if (!existsSync(path.join(folder, "package.json"))) {
        return [];
    }
    const { scripts = {} } = readJson(folder, "package.json");
    return [
        ...INSTALL_SCRIPTS.filter((script) => script in scripts).map((script) => `${script}: ${scripts[script]}`),
        ...(existsSync(path.join(folder, "binding.gyp")) ? ["binding.gyp"] : []),
    ];
}

export function diffOldWithNew(packageFolder) {
    deleteSourceMaps(packageFolder);
    const { status, stdout, stderr } = spawnSync("diff", ["-ruN", "old", "new"], {
        cwd: packageFolder,
        encoding: "utf8",
        maxBuffer: MAX_DIFF_BYTES,
    });
    if (status !== 0 && status !== 1) {
        throw new Error(`diff failed in ${packageFolder}: ${stderr}`);
    }
    return { diff: stdout, unreadable: stdout.split("\n").filter((line) => /^(Binary files|File) /.test(line)) };
}

function deleteSourceMaps(folder) {
    const mapFiles = globSync("**/*.map", { cwd: folder }).map((mapFile) => path.join(folder, mapFile));
    for (const mapFile of mapFiles.filter(isSourceMap)) {
        rmSync(mapFile);
    }
}

function isSourceMap(file) {
    if (!lstatSync(file).isFile()) {
        return false;
    }
    try {
        return typeof JSON.parse(readFileSync(file, "utf8")).mappings === "string";
    } catch {
        return false;
    }
}
