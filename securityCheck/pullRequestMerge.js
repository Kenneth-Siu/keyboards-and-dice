import { execFileSync } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import { canMergeWithoutOwner, compareSavedSites, getApprovalCode } from "./siteComparison.js";
import { readTestRecord } from "./testRecord.js";

const GITHUB_TIMEOUT_MS = 60_000;
const MAX_GITHUB_ANSWER_BYTES = 100_000_000;
const WORKFLOW_FILE = "deploy.yml";
const MERGEABLE_POLL_INTERVAL_MS = 5_000;
const MERGEABLE_TIMEOUT_MS = 300_000;
const DEPLOY_POLL_INTERVAL_MS = 15_000;
const DEPLOY_TIMEOUT_MS = 1_800_000;

export async function mergeTestedUpdate(workFolder, ownerApprovalCode) {
    const testRecord = readTestRecord(workFolder);
    checkTestsPassed(testRecord);
    checkMayPublish(workFolder, testRecord, ownerApprovalCode);
    const commit = runGit(["rev-parse", "HEAD"]);
    await waitUntilGitHubCanMerge(getTestedPullRequest(commit, testRecord));
    const pullRequest = getTestedPullRequest(commit, testRecord);
    const mergeCommit = merge(pullRequest, commit);
    console.log(`Merged ${pullRequest.html_url} as ${mergeCommit}. Waiting for the deploy.`);
    warnIfMainMoved(mergeCommit, testRecord);
    await checkDeployWorked(mergeCommit);
}

function checkTestsPassed({ failures }) {
    if (failures.length > 0) {
        throw new Error(`Not merged: these checks failed: ${failures.map(({ check }) => check).join(", ")}`);
    }
}

function checkMayPublish(workFolder, { hashesByChangedFile }, ownerApprovalCode) {
    const comparison = compareSavedSites(workFolder);
    if (canMergeWithoutOwner(comparison)) {
        return;
    }
    const { differencesInMain, contentDifferences, lookDifferences } = comparison;
    if (differencesInMain.length > 0) {
        throw new Error(
            `Not merged: main doesn't match itself, so the comparison can't be trusted: ${joinFileNames(differencesInMain)}`,
        );
    }
    if (contentDifferences.length > 0) {
        throw new Error(
            `Not merged: the update changes what's on the site, which only the owner can merge: ${joinFileNames(contentDifferences)}`,
        );
    }
    const approvalCode = getApprovalCode(workFolder, lookDifferences, hashesByChangedFile);
    if (ownerApprovalCode !== approvalCode) {
        throw new Error(
            `Not merged: the owner hasn't said yes to these differences, whose code is ${approvalCode}: ${joinFileNames(lookDifferences)}`,
        );
    }
}

function joinFileNames(differences) {
    return differences.map(({ file }) => file).join(", ");
}

function getTestedPullRequest(commit, testRecord) {
    const pullRequest = getPullRequestOfThisBranch(commit);
    checkMainHasNotMoved(testRecord);
    checkHoldsTestedUpdate(pullRequest, commit, testRecord);
    return pullRequest;
}

function getPullRequestOfThisBranch(commit) {
    const branch = runGit(["branch", "--show-current"]);
    // Check the branch again: GitHub ignores a head filter it can't read, and lists every pull request.
    const pullRequest = callGitHub([
        `repos/{owner}/{repo}/pulls?state=open&base=main&head={owner}:${encodeURIComponent(branch)}`,
    ]).find(({ head, base }) => head.ref === branch && head.repo?.full_name === base.repo.full_name);
    if (!pullRequest) {
        throw new Error(`Not merged: this session's branch, "${branch}", has no open pull request into main.`);
    }
    if (pullRequest.head.sha !== commit) {
        throw new Error(
            `Not merged: ${pullRequest.html_url} is at ${pullRequest.head.sha}, but this session's commit is ${commit}.`,
        );
    }
    return pullRequest;
}

function checkMainHasNotMoved({ mainCommit }) {
    const currentMainCommit = callGitHub(["repos/{owner}/{repo}/git/ref/heads/main"]).object.sha;
    if (currentMainCommit !== mainCommit) {
        throw new Error(`Not merged: main is now at ${currentMainCommit}, but the update was tested on ${mainCommit}.`);
    }
}

function checkHoldsTestedUpdate({ html_url }, commit, { mainCommit, hashesByChangedFile }) {
    const { status, files } = callGitHub([`repos/{owner}/{repo}/compare/${mainCommit}...${commit}`]);
    const hashesInPullRequest = Object.fromEntries(files.map(({ filename, sha }) => [filename, sha]));
    if (status !== "ahead" || !isDeepStrictEqual(hashesInPullRequest, hashesByChangedFile)) {
        throw new Error(
            `Not merged: ${html_url} isn't the tested update. It's "${status}" compared with the tested main, and changes ${Object.keys(hashesInPullRequest).join(", ")}.`,
        );
    }
}

async function waitUntilGitHubCanMerge({ number, html_url }) {
    const deadline = Date.now() + MERGEABLE_TIMEOUT_MS;
    while (Date.now() < deadline) {
        // GitHub works this out after a push, answers null until it has, and can refuse to merge before then.
        const { mergeable } = callGitHub([`repos/{owner}/{repo}/pulls/${number}`]);
        if (mergeable === false) {
            throw new Error(`Not merged: GitHub says ${html_url} can't be merged, such as because of a conflict.`);
        }
        if (mergeable) {
            return;
        }
        await wait(MERGEABLE_POLL_INTERVAL_MS);
    }
    throw new Error(
        `Not merged: GitHub didn't say whether ${html_url} can be merged in ${MERGEABLE_TIMEOUT_MS / 60_000} minutes.`,
    );
}

function merge({ number, html_url }, commit) {
    try {
        return callGitHub([
            "--method=PUT",
            `repos/{owner}/{repo}/pulls/${number}/merge`,
            "--raw-field=merge_method=merge",
            `--raw-field=sha=${commit}`,
        ]).sha;
    } catch (error) {
        throw new Error(`The merge request failed. Look at ${html_url} to see whether it was merged.`, {
            cause: error,
        });
    }
}

function warnIfMainMoved(mergeCommit, { mainCommit }) {
    const previousMainCommit = callGitHub([`repos/{owner}/{repo}/commits/${mergeCommit}`]).parents[0].sha;
    if (previousMainCommit !== mainCommit) {
        console.log(`main moved to ${previousMainCommit} just before the merge, so the update wasn't tested with it.`);
    }
}

async function checkDeployWorked(mergeCommit) {
    const deployRun = await waitForDeploy(mergeCommit);
    if (deployRun.conclusion !== "success") {
        throw new Error(
            `Merged, but the deploy didn't work. It ended as "${deployRun.conclusion}". See ${deployRun.html_url}`,
        );
    }
    console.log(`The deploy worked: ${deployRun.html_url}`);
}

async function waitForDeploy(mergeCommit) {
    const deadline = Date.now() + DEPLOY_TIMEOUT_MS;
    while (Date.now() < deadline) {
        const [run] = callGitHub([
            `repos/{owner}/{repo}/actions/workflows/${WORKFLOW_FILE}/runs?head_sha=${mergeCommit}&event=push`,
        ]).workflow_runs;
        if (run?.status === "completed") {
            return run;
        }
        await wait(DEPLOY_POLL_INTERVAL_MS);
    }
    throw new Error(
        `Merged, but the run of ${WORKFLOW_FILE} for ${mergeCommit} didn't finish in ${DEPLOY_TIMEOUT_MS / 60_000} minutes.`,
    );
}

function callGitHub(apiArguments) {
    return JSON.parse(
        execFileSync("gh", ["api", ...apiArguments], {
            encoding: "utf8",
            timeout: GITHUB_TIMEOUT_MS,
            maxBuffer: MAX_GITHUB_ANSWER_BYTES,
        }),
    );
}

function runGit(gitArguments) {
    return execFileSync("git", gitArguments, { encoding: "utf8" }).trim();
}
