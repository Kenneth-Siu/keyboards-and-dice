import { MAIN, UPDATE, makeSealedCopy, runSealed } from "./siteCopy.js";

const BROWSER_TEST_COMMAND = "npm run test:browser";
export const CHECKS = ["npm run format:check", "npm run lint", "npm test", BROWSER_TEST_COMMAND];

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
    return runCheck(makeSealedCopy(workFolder, MAIN), MAIN, BROWSER_TEST_COMMAND);
}

function runCheck(copyFolder, copyName, check) {
    const { status, output } = runSealed(copyFolder, check.split(" "));
    console.log(`${check} on ${copyName}: ${describeResult(status)}`);
    if (status !== 0) {
        console.log(output);
    }
    return status === 0;
}

function describeResult(status) {
    if (status === null) {
        return "stopped before it finished, such as for taking too long";
    }
    return status === 0 ? "passed" : "failed";
}
