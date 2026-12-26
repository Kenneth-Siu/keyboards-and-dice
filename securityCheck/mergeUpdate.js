import { parseArgs } from "node:util";
import { mergeTestedUpdate } from "./pullRequestMerge.js";

const {
    positionals: [workFolder],
    values: { "owner-said-yes-to": ownerApprovalCode },
} = parseArgs({ allowPositionals: true, options: { "owner-said-yes-to": { type: "string" } } });
if (!workFolder) {
    throw new Error("Usage: node securityCheck/mergeUpdate.js <work folder> [--owner-said-yes-to <code>]");
}

await mergeTestedUpdate(workFolder, ownerApprovalCode);
