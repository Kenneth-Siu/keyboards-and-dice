import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { findChangedPackages } from "./lockFile.js";
import { readJson } from "./npm.js";
import { diffOldWithNew, findInstallScripts, unpackPackage } from "./packageCode.js";
import { MAIN, UPDATE } from "./siteCopy.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/unpackChanges.js <work folder>");
}
const codeFolder = path.join(workFolder, "code");
rmSync(codeFolder, { recursive: true, force: true });

const changedPackages = findChangedPackages(
    readJson(path.join(workFolder, MAIN), "package-lock.json"),
    readJson(path.join(workFolder, UPDATE), "package-lock.json"),
);
for (const changedPackage of changedPackages) {
    await unpackAndPrint(changedPackage);
}

async function unpackAndPrint({ previousPackage, ...changedPackage }) {
    const { name, version } = changedPackage;
    const packageFolder = path.join(codeFolder, `${name.replace("/", "+")}@${version}`);
    const newFolder = path.join(packageFolder, "new");
    const oldFolder = path.join(packageFolder, "old");
    const cacheFolder = path.join(workFolder, "npm-cache");
    mkdirSync(oldFolder, { recursive: true });
    if (previousPackage) {
        await unpackPackage(previousPackage, oldFolder, cacheFolder);
    }
    await unpackPackage(changedPackage, newFolder, cacheFolder);

    const oldScripts = findInstallScripts(oldFolder);
    const newScripts = findInstallScripts(newFolder).filter((script) => !oldScripts.includes(script));
    const { diff, unreadable } = diffOldWithNew(packageFolder);
    const diffFile = path.join(packageFolder, "changes.diff");
    writeFileSync(diffFile, diff);
    console.log(`\n${name} ${previousPackage?.version ?? "(new)"} -> ${version}`);
    console.log(`- What changed: ${diffFile} (${diff.split("\n").length} lines)`);
    for (const line of unreadable) {
        console.log(`- Not shown in that file: ${line}`);
    }
    if (newScripts.length > 0) {
        console.log(`- REFUSE: newly runs a script when it's installed: ${newScripts.join(", ")}`);
        process.exitCode = 1;
    }
}
