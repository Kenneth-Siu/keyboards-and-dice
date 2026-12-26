import { MAIN, UPDATE, makeSealedCopy, runSealed } from "./siteCopy.js";

const BROWSER_TESTS = "npm run test:browser";
export const CHECKS = ["npm run format:check", "npm run lint", "npm test", BROWSER_TESTS];

const LAST_LINES_COUNT = 60;

export function runChecksAndListFailures(workFolder) {
    const updateCopy = makeSealedCopy(workFolder, UPDATE);
    const failedChecks = CHECKS.filter((check) => !runCheck(updateCopy, UPDATE, check));
    if (failedChecks.length === 0) {
        return [];
    }
    const mainCopy = makeSealedCopy(workFolder, MAIN);
    return failedChecks.map((check) => ({ check, isUpdateToBlame: runCheck(mainCopy, MAIN, check) }));
}

export function runBrowserTestsOnMain(workFolder) {
    return runCheck(makeSealedCopy(workFolder, MAIN), MAIN, BROWSER_TESTS);
}

function runCheck(copyFolder, copyName, check) {
    const { status, output } = runSealed(copyFolder, check.split(" "));
    console.log(`${check} on ${copyName}: ${status === 0 ? "passed" : "failed"}`);
    if (status !== 0) {
        console.log(output.split("\n").slice(-LAST_LINES_COUNT).join("\n"));
    }
    return status === 0;
}
