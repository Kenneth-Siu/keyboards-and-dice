import { readFileSync } from "node:fs";
import path from "node:path";
import { MAIN, UPDATE, listFilesInCopy, makeSealedCopy, runSealed } from "./siteCopy.js";

const BUILT_SITE_FOLDER = "build/client";

export function buildSitesAndListDifferences(workFolder) {
    const mainCopy = makeBuiltCopy(workFolder, MAIN);
    const updateCopy = makeBuiltCopy(workFolder, UPDATE);
    return listDifferences(mainCopy, updateCopy);
}

function makeBuiltCopy(workFolder, copyName) {
    const copyFolder = makeSealedCopy(workFolder, copyName);
    const { status, output } = runSealed(copyFolder, ["npm", "run", "build"]);
    if (status !== 0) {
        throw new Error(`The site didn't build on ${copyName}, so the built files can't be compared.\n${output}`);
    }
    return copyFolder;
}

function listDifferences(mainCopy, updateCopy) {
    const mainFiles = listBuiltFiles(mainCopy);
    const updateFiles = listBuiltFiles(updateCopy);
    const isSame = (file) => readBuiltFile(mainCopy, file).equals(readBuiltFile(updateCopy, file));
    return [
        ...mainFiles
            .filter((file) => updateFiles.includes(file) && !isSame(file))
            .map((file) => ({ file, change: "changed" })),
        ...updateFiles.filter((file) => !mainFiles.includes(file)).map((file) => ({ file, change: "added" })),
        ...mainFiles.filter((file) => !updateFiles.includes(file)).map((file) => ({ file, change: "removed" })),
    ];
}

function listBuiltFiles(copyFolder) {
    const files = listFilesInCopy(copyFolder, BUILT_SITE_FOLDER);
    if (files.length === 0) {
        throw new Error(`The build made no files in ${path.join(copyFolder, BUILT_SITE_FOLDER)}.`);
    }
    return files;
}

function readBuiltFile(copyFolder, file) {
    return readFileSync(path.join(copyFolder, BUILT_SITE_FOLDER, file));
}
