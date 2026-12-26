import { testUpdateAndSaveRecord } from "./testRecord.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/testUpdate.js <work folder>");
}

const { failures, builtFileDifferences } = testUpdateAndSaveRecord(workFolder);
for (const { check, isUpdateToBlame } of failures) {
    console.log(
        isUpdateToBlame
            ? `${check}: the update breaks it`
            : `${check}: fails without the update too, so it can't say whether the update is safe`,
    );
}
if (builtFileDifferences?.length === 0) {
    console.log("The built files are the same with and without the update.");
}
for (const { file, change } of builtFileDifferences ?? []) {
    console.log(`Built file ${change} by the update: ${file}`);
}
process.exitCode = failures.length > 0 ? 1 : 0;
