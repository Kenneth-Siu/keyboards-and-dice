import { mergeTestedUpdate } from "./pullRequestMerge.js";

const [workFolder] = process.argv.slice(2);
if (!workFolder) {
    throw new Error("Usage: node securityCheck/mergeUpdate.js <work folder>");
}

await mergeTestedUpdate(workFolder);
