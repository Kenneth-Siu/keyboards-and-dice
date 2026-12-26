import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { findChangedPackages, findRefusals, listPackages } from "./lockFile.js";
import {
    LockFileError,
    changeLockFile,
    fetchFaultyRanges,
    isOldEnough,
    readAudit,
    readJson,
    readMinAgeDays,
    readPublishDatesByVersion,
} from "./npm.js";
import { choosePins, getPinnedPackageName, removePinsOf, replacePins } from "./pins.js";
import { MAIN, PACKAGE_FILES, SITE, UPDATE } from "./siteCopy.js";
import { saveMainCommit } from "./testRecord.js";
import { findProblems, summarizeChanges } from "./updateRules.js";

const {
    positionals: [workFolder],
    values: { "leave-out": packageNamesToLeaveOut },
} = parseArgs({ allowPositionals: true, options: { "leave-out": { type: "string", multiple: true, default: [] } } });
if (!workFolder) {
    throw new Error("Usage: node securityCheck/planUpdate.js <work folder> [--leave-out <package>]...");
}
const siteFolder = path.join(workFolder, SITE);
const mainFolder = path.join(workFolder, MAIN);
const updateFolder = path.join(workFolder, UPDATE);
const publishDatesByPackage = new Map();

const mainCommit = copyNewestMain();
const minAgeDays = readMinAgeDays(mainFolder);
const mainState = readState(mainFolder);
const reasonsByPackage = await updatePackagesAndCollectReasons();
printPlan();

function copyNewestMain() {
    for (const folder of [SITE, MAIN, UPDATE]) {
        rmSync(path.join(workFolder, folder), { recursive: true, force: true });
    }
    execFileSync("git", ["fetch", "--quiet", "origin", "main"]);
    const commit = execFileSync("git", ["rev-parse", "FETCH_HEAD"], { encoding: "utf8" }).trim();
    mkdirSync(siteFolder, { recursive: true });
    const archiveFile = path.join(workFolder, "site.tar");
    execFileSync("git", ["archive", "--output", archiveFile, commit]);
    execFileSync("tar", ["-xf", archiveFile, "-C", siteFolder]);
    rmSync(archiveFile);
    for (const folder of [mainFolder, updateFolder]) {
        mkdirSync(folder);
        for (const file of PACKAGE_FILES) {
            cpSync(path.join(siteFolder, file), path.join(folder, file));
        }
    }
    saveMainCommit(workFolder, commit);
    return commit;
}

function readState(folder) {
    return { packageJson: readJson(folder, "package.json"), faults: readAudit(folder).faults };
}

async function updatePackagesAndCollectReasons() {
    const faultyPackageNames = mainState.faults.map(({ packageName }) => packageName);
    const pinnedPackageNames = Object.keys(readPins()).map(getPinnedPackageName);
    const packageNames = [...new Set([...faultyPackageNames, ...pinnedPackageNames])];
    const unknownNames = packageNamesToLeaveOut.filter((packageName) => !packageNames.includes(packageName));
    if (unknownNames.length > 0) {
        throw new Error(`Can't leave out ${unknownNames.join(", ")}. The choices are: ${packageNames.join(", ")}`);
    }
    const reasons = new Map();
    for (const packageName of packageNames) {
        const isLeftOut = packageNamesToLeaveOut.includes(packageName);
        reasons.set(packageName, isLeftOut ? ["left out as asked"] : await updatePackage(packageName));
    }
    return reasons;
}

async function updatePackage(packageName) {
    const updateProblems = await keepIfBetter(() => updateWithoutPins(packageName));
    if (!isFaulty(packageName)) {
        return updateProblems.map((problem) => `without the pin, ${problem}`);
    }
    const pinProblems = await keepIfBetter(() => pin(packageName));
    return [
        ...updateProblems.map((problem) => `with an ordinary update, ${problem}`),
        ...pinProblems.map((problem) => `with a pin, ${problem}`),
        ...(isFaulty(packageName) && pinProblems.length === 0 ? ["the update fixes only some of its faults"] : []),
    ];
}

async function keepIfBetter(changePackageFiles) {
    const filesBefore = PACKAGE_FILES.map((file) => [file, readFileSync(path.join(updateFolder, file))]);
    const problems = await changeAndFindProblems(changePackageFiles);
    if (problems.length > 0) {
        for (const [file, contents] of filesBefore) {
            writeFileSync(path.join(updateFolder, file), contents);
        }
    }
    return problems;
}

async function changeAndFindProblems(changePackageFiles) {
    const stateBefore = readState(updateFolder);
    try {
        const reasonsForNoChange = await changePackageFiles();
        if (reasonsForNoChange) {
            return reasonsForNoChange;
        }
    } catch (error) {
        if (error instanceof LockFileError) {
            return [error.message];
        }
        throw error;
    }
    const problems = findProblems(stateBefore, readState(updateFolder));
    return problems.length > 0 ? problems : findAllRefusals();
}

function findAllRefusals() {
    return findChanges().flatMap((changedPackage) =>
        findRefusals(changedPackage, { isOldEnough: isOldEnough(getPublishDate(changedPackage), minAgeDays) }),
    );
}

function updateWithoutPins(packageName) {
    writePins(removePinsOf(packageName, readPins()));
    if (isFaulty(packageName)) {
        changeLockFile(updateFolder, ["update", packageName]);
    }
    if (isFaulty(packageName)) {
        const dependentNames = readAudit(updateFolder).findDependents(packageName);
        changeLockFile(updateFolder, ["update", packageName, ...dependentNames]);
    }
}

async function pin(packageName) {
    writePins(removePinsOf(packageName, readPins()));
    const installedVersions = listPackages(readJson(updateFolder, "package-lock.json"))
        .filter(({ name }) => name === packageName)
        .map(({ version }) => version);
    const { dependencies, devDependencies } = readJson(updateFolder, "package.json");
    const publishDatesByVersion = getPublishDatesByVersion(packageName);
    const { pins, reasons } = choosePins({
        packageName,
        rangeInPackageJson: { ...dependencies, ...devDependencies }[packageName],
        installedVersions: [...new Set(installedVersions)],
        publishDatesByVersion,
        faultyRanges: await fetchFaultyRanges(packageName, Object.keys(publishDatesByVersion)),
        isDateOldEnough: (publishDate) => isOldEnough(publishDate, minAgeDays),
    });
    if (Object.keys(pins).length === 0) {
        return reasons;
    }
    writePins({ ...readPins(), ...pins });
}

function readPins() {
    return readJson(updateFolder, "package.json").overrides ?? {};
}

function writePins(pins) {
    if (Object.keys(pins).length === 0 && Object.keys(readPins()).length === 0) {
        return;
    }
    const packageJson = replacePins(readJson(updateFolder, "package.json"), pins);
    writeFileSync(path.join(updateFolder, "package.json"), `${JSON.stringify(packageJson, null, 4)}\n`);
    changeLockFile(updateFolder, ["install"]);
}

function isFaulty(packageName) {
    return readAudit(updateFolder).faults.some((fault) => fault.packageName === packageName);
}

function findChanges() {
    return findChangedPackages(readJson(mainFolder, "package-lock.json"), readJson(updateFolder, "package-lock.json"));
}

function getPublishDate({ name, version }) {
    return getPublishDatesByVersion(name)[version];
}

function getPublishDatesByVersion(packageName) {
    if (!publishDatesByPackage.has(packageName)) {
        publishDatesByPackage.set(packageName, readPublishDatesByVersion(updateFolder, packageName));
    }
    return publishDatesByPackage.get(packageName);
}

function printPlan() {
    const updateState = readState(updateFolder);
    const changes = summarizeChanges(mainState, updateState);
    console.log(`Made from main at ${mainCommit}`);
    printList("Faults fixed", changes.faultsFixed.map(describeFault));
    printList("Pins added", changes.pinsAdded);
    printList("Pins taken out", changes.pinsTakenOut);
    printList("Packages added or changed", findChanges().map(describeChangedPackage));
    printList("Pins kept, and why", changes.packageNamesOfKeptPins.map(describeReasons));
    printList("Faults left", updateState.faults.map(describeFault));
    const faultyPackageNames = updateState.faults.map(({ packageName }) => packageName);
    printList("Why those faults are left", [...new Set(faultyPackageNames)].map(describeReasons));
    console.log(hasUpdate() ? `\nThe update is in ${updateFolder}` : "\nThere's no update to make.");
}

function describeFault({ packageName, version, severity, title, url }) {
    return `${packageName} ${version}: ${title} (${severity}, ${url})`;
}

function describeChangedPackage({ name, version, previousPackage }) {
    const publishDate = getPublishDate({ name, version });
    return `${name} ${previousPackage?.version ?? "(new)"} -> ${version}, published ${publishDate}`;
}

function describeReasons(packageName) {
    return `${packageName}: ${reasonsByPackage.get(packageName).join("; ")}`;
}

function hasUpdate() {
    return PACKAGE_FILES.some((file) => {
        const mainContents = readFileSync(path.join(mainFolder, file));
        return !mainContents.equals(readFileSync(path.join(updateFolder, file)));
    });
}

function printList(heading, lines) {
    if (lines.length > 0) {
        console.log(`\n${heading}:\n${lines.map((line) => `- ${line}`).join("\n")}`);
    }
}
