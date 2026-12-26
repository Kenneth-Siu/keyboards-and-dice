import { createHash } from "node:crypto";
import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { compareOnceMainMatchesItself, hasSameFiles, readWithoutPdfDates } from "../looks/siteDifferences.js";
import { MAIN, UPDATE, listFilesInCopy, makeSealedCopy, runSealed } from "./siteCopy.js";

const BUILT_SITE_FOLDER = "build/client";
const COMPARED_FOLDER = "compared";
const PICTURES_FOLDER = "pictures";
const MAIN_AGAIN = "main-again";
const APPROVAL_CODE_LENGTH = 12;

export function removeSavedComparison(workFolder) {
    for (const folder of [COMPARED_FOLDER, PICTURES_FOLDER]) {
        rmSync(path.join(workFolder, folder), { recursive: true, force: true });
    }
}

export function buildSitesAndTakeLooks(workFolder) {
    for (const copyName of [MAIN, UPDATE]) {
        buildAndSaveSite(workFolder, copyName);
    }
    if (hasSameFiles(getSiteFolder(workFolder, MAIN), getSiteFolder(workFolder, UPDATE))) {
        return;
    }
    takeLooks(workFolder);
    const { lookDifferences } = compareSavedSites(workFolder);
    if (lookDifferences.length > 0) {
        drawDifferences(
            workFolder,
            lookDifferences.map(({ file }) => file),
        );
    }
}

export function compareSavedSites(workFolder) {
    const mainSiteFolder = getSiteFolder(workFolder, MAIN);
    const updateSiteFolder = getSiteFolder(workFolder, UPDATE);
    if (hasSameFiles(mainSiteFolder, updateSiteFolder)) {
        return { differencesInMain: [], contentDifferences: [], lookDifferences: [] };
    }
    const main = { siteFolder: mainSiteFolder, looksFolder: getLooksFolder(workFolder, MAIN) };
    return compareOnceMainMatchesItself({
        main,
        mainAgain: { ...main, looksFolder: getLooksFolder(workFolder, MAIN_AGAIN) },
        changed: { siteFolder: updateSiteFolder, looksFolder: getLooksFolder(workFolder, UPDATE) },
    });
}

export function canMergeWithoutOwner(comparison) {
    return Object.values(comparison).flat().length === 0;
}

export function getApprovalCode(workFolder, lookDifferences, hashesByChangedFile) {
    const shownFiles = lookDifferences.map(({ file }) => [
        file,
        ...[MAIN, UPDATE].map((name) => hashIfThere(path.join(getLooksFolder(workFolder, name), file))),
    ]);
    return hash(JSON.stringify([hashesByChangedFile, shownFiles])).slice(0, APPROVAL_CODE_LENGTH);
}

export function getPicturesFolder(workFolder) {
    return path.join(workFolder, PICTURES_FOLDER);
}

function buildAndSaveSite(workFolder, copyName) {
    const copyFolder = makeSealedCopy(workFolder, copyName);
    runSealedOrThrow(copyFolder, ["npm", "run", "build"], `The site didn't build on ${copyName}`);
    saveFromCopy(copyFolder, BUILT_SITE_FOLDER, getSiteFolder(workFolder, copyName));
}

function takeLooks(workFolder) {
    // Use a new copy: writing the sites into one where packages' code has run could follow a link it left there.
    const copyFolder = makeSealedCopy(workFolder, MAIN);
    for (const siteName of [MAIN, UPDATE]) {
        cpSync(getSiteFolder(workFolder, siteName), path.join(copyFolder, getSiteFolder("", siteName)), {
            recursive: true,
        });
    }
    for (const [siteName, looksName] of [
        [MAIN, MAIN],
        [MAIN, MAIN_AGAIN],
        [UPDATE, UPDATE],
    ]) {
        const looksFolder = getLooksFolder("", looksName);
        const variables = [`PUBLISHED_FOLDER=${getSiteFolder("", siteName)}`, `LOOKS_FOLDER=${looksFolder}`];
        const command = ["npx", "playwright", "test", "--config", "looks/playwright.config.js"];
        runSealedOrThrow(
            copyFolder,
            ["env", ...variables, ...command],
            `The screenshots of ${looksName} couldn't be taken`,
        );
        saveFromCopy(copyFolder, looksFolder, getLooksFolder(workFolder, looksName));
        console.log(`Took the screenshots of ${looksName}.`);
    }
}

function drawDifferences(workFolder, files) {
    const copyFolder = makeSealedCopy(workFolder, MAIN);
    const looksFolders = [MAIN, UPDATE].map((name) => getLooksFolder("", name));
    for (const looksFolder of looksFolders) {
        for (const file of files.filter((lookFile) => existsSync(path.join(workFolder, looksFolder, lookFile)))) {
            cpSync(path.join(workFolder, looksFolder, file), path.join(copyFolder, looksFolder, file));
        }
    }
    runSealedOrThrow(
        copyFolder,
        ["node", "looks/drawDifferences.js", ...looksFolders, PICTURES_FOLDER, ...files],
        "The before and after pictures couldn't be drawn",
    );
    saveFromCopy(copyFolder, PICTURES_FOLDER, getPicturesFolder(workFolder));
}

function runSealedOrThrow(copyFolder, command, problem) {
    const { status, output } = runSealed(copyFolder, command);
    if (status !== 0) {
        throw new Error(`${problem}, so the sites can't be compared.\n${output}`);
    }
}

function saveFromCopy(copyFolder, folder, savedFolder) {
    const files = listFilesInCopy(copyFolder, folder);
    if (files.length === 0) {
        throw new Error(`There are no files in ${path.join(copyFolder, folder)}, so the sites can't be compared.`);
    }
    for (const file of files) {
        cpSync(path.join(copyFolder, folder, file), path.join(savedFolder, file));
    }
}

function getSiteFolder(folder, siteName) {
    return path.join(folder, COMPARED_FOLDER, "sites", siteName);
}

function getLooksFolder(folder, looksName) {
    return path.join(folder, COMPARED_FOLDER, "looks", looksName);
}

function hashIfThere(file) {
    return existsSync(file) ? hash(readWithoutPdfDates(file)) : null;
}

function hash(contents) {
    return createHash("sha256").update(contents).digest("hex");
}
