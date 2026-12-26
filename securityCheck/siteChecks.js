import { MAIN, UPDATE, checkCopyIsSealed, makeInstalledCopy, runSealed } from "./siteCopy.js";

export const CHECKS = ["npm run format:check", "npm run lint", "npm test", "npm run test:browser"];

const LAST_LINES_COUNT = 60;

export function runChecksAndListFailures(workFolder) {
    const updateCopy = makeInstalledCopy(workFolder, UPDATE);
    checkCopyIsSealed(updateCopy);
    const failedChecks = CHECKS.filter((check) => !runCheck(updateCopy, UPDATE, check));
    if (failedChecks.length === 0) {
        return [];
    }
    const mainCopy = makeInstalledCopy(workFolder, MAIN);
    return failedChecks.map((check) => ({ check, isUpdateToBlame: runCheck(mainCopy, MAIN, check) }));
}

function runCheck(copyFolder, copyName, check) {
    const { status, output } = runSealed(copyFolder, check.split(" "));
    console.log(`${check} on ${copyName}: ${status === 0 ? "passed" : "failed"}`);
    if (status !== 0) {
        console.log(output.split("\n").slice(-LAST_LINES_COUNT).join("\n"));
    }
    return status === 0;
}
