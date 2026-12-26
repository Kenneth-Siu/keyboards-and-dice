import { runChecksAndListFailures } from "./siteChecks.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/testUpdate.js <work folder>");
}

const failures = runChecksAndListFailures(workFolder);
for (const { check, isUpdateToBlame } of failures) {
    console.log(
        isUpdateToBlame
            ? `${check}: the update breaks it`
            : `${check}: fails without the update too, so it can't say whether the update is safe`,
    );
}
process.exitCode = failures.length > 0 ? 1 : 0;
