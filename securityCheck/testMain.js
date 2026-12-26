import { runBrowserTestsOnMain } from "./siteChecks.js";
import { copyNewestMain } from "./siteCopy.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/testMain.js <new work folder>");
}

console.log(`Testing main at ${copyNewestMain(workFolder)}`);
if (!runBrowserTestsOnMain(workFolder)) {
    process.exitCode = 1;
}
