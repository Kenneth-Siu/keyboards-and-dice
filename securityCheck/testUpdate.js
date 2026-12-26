import { printDifferences } from "../looks/siteDifferences.js";
import { canMergeWithoutOwner, compareSavedSites, getApprovalCode, getPicturesFolder } from "./siteComparison.js";
import { testUpdateAndSaveRecord } from "./testRecord.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/testUpdate.js <work folder>");
}

const { failures, hashesByChangedFile } = testUpdateAndSaveRecord(workFolder);
if (failures.length > 0) {
    printFailures();
    process.exitCode = 1;
} else {
    printComparison(compareSavedSites(workFolder));
}

function printFailures() {
    for (const { check, isUpdateToBlame } of failures) {
        console.log(
            isUpdateToBlame
                ? `${check}: the update breaks it`
                : `${check}: fails without the update too, so it can't say whether the update is safe`,
        );
    }
}

function printComparison(comparison) {
    const { differencesInMain, contentDifferences, lookDifferences } = comparison;
    if (canMergeWithoutOwner(comparison)) {
        console.log(
            "Nothing a visitor gets is different, apart from the code behind the pages, so this update can be merged without the owner.",
        );
        return;
    }
    console.log("This update can't be merged without the owner.");
    printDifferences(
        "main doesn't match itself, so the comparison can't be trusted. It says nothing about the update:",
        differencesInMain,
    );
    printDifferences("The update changes what's on these pages or in these files:", contentDifferences);
    printDifferences("The update changes how these look:", lookDifferences);
    if (lookDifferences.length > 0) {
        console.log(`Before and after, side by side: ${getPicturesFolder(workFolder)}`);
    }
    if (lookDifferences.length > 0 && contentDifferences.length === 0) {
        console.log(`Code for these differences: ${getApprovalCode(workFolder, lookDifferences, hashesByChangedFile)}`);
    }
}
