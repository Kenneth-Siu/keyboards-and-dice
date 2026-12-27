import { runBrowserTestsOnMain } from "./siteChecks.js";
import { copyNewestMain } from "./siteCopy.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/testMain.js <new work folder>");
}

const mainCommit = copyNewestMain(workFolder);
console.log(`Testing main at ${mainCommit}`);
if (!runBrowserTestsOnMain(workFolder)) {
    process.exitCode = 1;
}
