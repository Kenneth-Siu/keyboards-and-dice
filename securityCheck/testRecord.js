import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildSitesAndListDifferences } from "./builtSite.js";
import { readJson } from "./npm.js";
import { runChecksAndListFailures } from "./siteChecks.js";
import { MAIN, PACKAGE_FILES, UPDATE } from "./siteCopy.js";

const MAIN_COMMIT_FILE = "main-commit.txt";
const TEST_RECORD_FILE = "test-record.json";

export function saveMainCommit(workFolder, commit) {
    writeFileSync(path.join(workFolder, MAIN_COMMIT_FILE), commit);
}

export function testUpdateAndSaveRecord(workFolder) {
    const recordFile = path.join(workFolder, TEST_RECORD_FILE);
    rmSync(recordFile, { force: true });
    const mainCommit = readFileSync(path.join(workFolder, MAIN_COMMIT_FILE), "utf8");
    const hashesByChangedFile = hashChangedPackageFiles(workFolder);
    const failures = runChecksAndListFailures(workFolder);
    const builtFileDifferences = failures.length === 0 ? buildSitesAndListDifferences(workFolder) : null;
    const testRecord = { mainCommit, hashesByChangedFile, failures, builtFileDifferences };
    writeFileSync(recordFile, JSON.stringify(testRecord, null, 4));
    return testRecord;
}

export function readTestRecord(workFolder) {
    if (!existsSync(path.join(workFolder, TEST_RECORD_FILE))) {
        throw new Error(
            `Not merged: ${workFolder} has no ${TEST_RECORD_FILE}, so testUpdate.js hasn't finished there.`,
        );
    }
    return readJson(workFolder, TEST_RECORD_FILE);
}

function hashChangedPackageFiles(workFolder) {
    const changedFiles = PACKAGE_FILES.map((file) => ({
        file,
        mainHash: hashAsGitDoes(path.join(workFolder, MAIN, file)),
        updateHash: hashAsGitDoes(path.join(workFolder, UPDATE, file)),
    })).filter(({ mainHash, updateHash }) => mainHash !== updateHash);
    return Object.fromEntries(changedFiles.map(({ file, updateHash }) => [file, updateHash]));
}

function hashAsGitDoes(file) {
    const contents = readFileSync(file);
    return createHash("sha1").update(`blob ${contents.length}\0`).update(contents).digest("hex");
}
