import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mergeTestedUpdate } from "./pullRequestMerge.js";
import { compareSavedSites, getApprovalCode } from "./siteComparison.js";

vi.mock("node:child_process", () => ({ execFileSync: vi.fn(), spawnSync: vi.fn() }));
vi.mock("node:timers/promises", () => ({ setTimeout: vi.fn() }));

const REPO = "owner/site";
const BRANCH = "claude/security-check";
const MAIN_COMMIT = "main-commit";
const TESTED_COMMIT = "tested-commit";
const MERGE_COMMIT = "merge-commit";
const HASHES = { "package-lock.json": "lock-hash" };

let workFolder;
let gitHub;

beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.useFakeTimers({ toFake: ["Date"] });
    wait.mockImplementation(async (delayMs) => vi.setSystemTime(Date.now() + delayMs));
    workFolder = mkdtempSync(path.join(tmpdir(), "update-merge-"));
    saveTestRecord({});
    saveSitesAndLooks({});
    gitHub = {
        pullRequests: [makePullRequest({})],
        mainCommit: MAIN_COMMIT,
        comparison: { status: "ahead", files: [{ filename: "package-lock.json", sha: "lock-hash" }] },
        mergeable: true,
        deployRuns: [{ status: "completed", conclusion: "success" }],
        mainCommitWhenMerged: MAIN_COMMIT,
        mergeRequests: [],
    };
    execFileSync.mockImplementation((program, programArguments) =>
        program === "git" ? answerGit(programArguments) : JSON.stringify(answerGitHub(programArguments)),
    );
});

afterEach(() => {
    vi.useRealTimers();
    vi.resetAllMocks();
    rmSync(workFolder, { recursive: true });
});

function saveTestRecord(changes) {
    const testRecord = {
        mainCommit: MAIN_COMMIT,
        hashesByChangedFile: HASHES,
        failures: [],
        ...changes,
    };
    writeFileSync(path.join(workFolder, "test-record.json"), JSON.stringify(testRecord));
}

function saveSitesAndLooks({
    updateRobots = "robots",
    updateScript = "script",
    updateLook = "look",
    mainAgainLook = "look",
}) {
    const filesByFolder = {
        "sites/main": { "robots.txt": "robots", "assets/page-abcd1234.js": "script" },
        "sites/update": { "robots.txt": updateRobots, "assets/page-abcd1234.js": updateScript },
        "looks/main": { "home.png": "look" },
        "looks/main-again": { "home.png": mainAgainLook },
        "looks/update": { "home.png": updateLook },
    };
    for (const [folder, contentsByFile] of Object.entries(filesByFolder)) {
        for (const [file, contents] of Object.entries(contentsByFile)) {
            const savedFile = path.join(workFolder, "compared", folder, file);
            mkdirSync(path.dirname(savedFile), { recursive: true });
            writeFileSync(savedFile, contents);
        }
    }
}

function getCodeShownToOwner() {
    return getApprovalCode(workFolder, compareSavedSites(workFolder).lookDifferences, HASHES);
}

function makePullRequest({ repo = REPO, branch = BRANCH, commit = TESTED_COMMIT }) {
    return {
        number: 7,
        html_url: "https://github.com/owner/site/pull/7",
        head: { ref: branch, sha: commit, repo: repo && { full_name: repo } },
        base: { repo: { full_name: REPO } },
    };
}

function answerGit(gitArguments) {
    return { "rev-parse HEAD": `${TESTED_COMMIT}\n`, "branch --show-current": `${BRANCH}\n` }[gitArguments.join(" ")];
}

function answerGitHub([, ...apiArguments]) {
    if (apiArguments[0] === "--method=PUT") {
        gitHub.mergeRequests.push(apiArguments.slice(1));
        if (gitHub.refusesToMerge) {
            throw new Error("HTTP 409");
        }
        return { sha: MERGE_COMMIT };
    }
    const address = apiArguments[0].replace("repos/{owner}/{repo}/", "");
    const answers = {
        "pulls?state=open&base=main&head={owner}:claude%2Fsecurity-check": () => gitHub.pullRequests,
        "pulls/7": () => ({ mergeable: gitHub.mergeable }),
        "git/ref/heads/main": () => ({ object: { sha: gitHub.mainCommit } }),
        [`compare/${MAIN_COMMIT}...${TESTED_COMMIT}`]: () => gitHub.comparison,
        [`commits/${MERGE_COMMIT}`]: () => ({
            parents: [{ sha: gitHub.mainCommitWhenMerged }, { sha: TESTED_COMMIT }],
        }),
        [`actions/workflows/deploy.yml/runs?head_sha=${MERGE_COMMIT}&event=push`]: () => ({
            workflow_runs: gitHub.deployRuns,
        }),
    };
    return answers[address]();
}

describe("mergeTestedUpdate", () => {
    it("merges exactly the tested commit, once, and says that the deploy worked", async () => {
        await mergeTestedUpdate(workFolder);

        expect(gitHub.mergeRequests).toEqual([
            [
                "repos/{owner}/{repo}/pulls/7/merge",
                "--raw-field=merge_method=merge",
                `--raw-field=sha=${TESTED_COMMIT}`,
            ],
        ]);
        expect(console.log).toHaveBeenLastCalledWith(expect.stringContaining("The deploy worked"));
        expect(console.log).not.toHaveBeenCalledWith(expect.stringContaining("main moved"));
    });

    it("merges an update that changes only a script, when no screenshot differs", async () => {
        saveSitesAndLooks({ updateScript: "new script" });

        await mergeTestedUpdate(workFolder);

        expect(gitHub.mergeRequests).toHaveLength(1);
    });

    it("merges an update that changes how a page looks once the owner says yes to those differences", async () => {
        saveSitesAndLooks({ updateScript: "new script", updateLook: "new look" });

        await mergeTestedUpdate(workFolder, getCodeShownToOwner());

        expect(gitHub.mergeRequests).toHaveLength(1);
    });

    it("refuses when the owner said yes to other differences", async () => {
        saveSitesAndLooks({ updateScript: "new script", updateLook: "new look" });
        const ownerApprovalCode = getCodeShownToOwner();
        saveSitesAndLooks({ updateScript: "new script", updateLook: "another look" });

        await expect(mergeTestedUpdate(workFolder, ownerApprovalCode)).rejects.toThrow("the owner hasn't said yes");
        expect(gitHub.mergeRequests).toEqual([]);
    });

    it("refuses a different look that the owner hasn't said yes to", async () => {
        saveSitesAndLooks({ updateScript: "new script", updateLook: "new look" });

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow("home.png");
        expect(gitHub.mergeRequests).toEqual([]);
    });

    it.each([
        ["a check failed", { failures: [{ check: "npm test" }] }, {}, "npm test"],
        ["a file that isn't a script or a style differs", {}, { updateRobots: "new robots" }, "robots.txt"],
        ["main doesn't match itself", {}, { updateScript: "new", mainAgainLook: "other look" }, "can't be trusted"],
    ])("refuses when %s, even with the owner's yes", async (_problem, recordChanges, siteChanges, reason) => {
        saveTestRecord(recordChanges);
        saveSitesAndLooks({ updateLook: "new look", ...siteChanges });

        await expect(mergeTestedUpdate(workFolder, getCodeShownToOwner())).rejects.toThrow(reason);
        expect(gitHub.mergeRequests).toEqual([]);
    });

    it("refuses when the update hasn't been tested", async () => {
        rmSync(path.join(workFolder, "test-record.json"));

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow("testUpdate.js hasn't finished");
        expect(gitHub.mergeRequests).toEqual([]);
    });

    const otherLockFile = { filename: "package-lock.json", sha: "other-hash" };
    const testedLockFile = { filename: "package-lock.json", sha: "lock-hash" };
    it.each([
        ["there's no pull request", { pullRequests: [] }, "no open pull request"],
        [
            "the pull request comes from a fork with the same branch name",
            { pullRequests: [makePullRequest({ repo: "someone/site" })] },
            "no open pull request",
        ],
        [
            "the pull request comes from a fork that was deleted",
            { pullRequests: [makePullRequest({ repo: null })] },
            "no open pull request",
        ],
        [
            "the pull request comes from another branch",
            { pullRequests: [makePullRequest({ branch: "someone-else" })] },
            "no open pull request",
        ],
        [
            "someone pushed to the pull request",
            { pullRequests: [makePullRequest({ commit: "later-commit" })] },
            "later-commit",
        ],
        ["main has moved", { mainCommit: "newer-main" }, "main is now at newer-main"],
        [
            "the pull request holds other versions",
            { comparison: { status: "ahead", files: [otherLockFile] } },
            "isn't the tested update",
        ],
        [
            "the pull request changes another file",
            { comparison: { status: "ahead", files: [testedLockFile, { filename: "src/a.js", sha: "a-hash" }] } },
            "src/a.js",
        ],
        [
            "the pull request leaves out a tested file",
            { comparison: { status: "ahead", files: [] } },
            "isn't the tested update",
        ],
        [
            "the pull request isn't built on the tested main",
            { comparison: { status: "diverged", files: [testedLockFile] } },
            "diverged",
        ],
        ["GitHub finds a conflict", { mergeable: false }, "can't be merged"],
        ["GitHub never says whether it can merge", { mergeable: null }, "didn't say"],
    ])("refuses when %s", async (_problem, gitHubChanges, reason) => {
        Object.assign(gitHub, gitHubChanges);

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow(reason);
        expect(gitHub.mergeRequests).toEqual([]);
    });

    it("waits until GitHub has worked out whether it can merge", async () => {
        gitHub.mergeable = null;
        wait.mockImplementation(async () => {
            expect(gitHub.mergeRequests).toEqual([]);
            gitHub.mergeable = true;
        });

        await mergeTestedUpdate(workFolder);

        expect(gitHub.mergeRequests).toHaveLength(1);
    });

    it("refuses when main moves while GitHub works out whether it can merge", async () => {
        gitHub.mergeable = null;
        wait.mockImplementation(async () => {
            gitHub.mergeable = true;
            gitHub.mainCommit = "newer-main";
        });

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow("main is now at newer-main");
        expect(gitHub.mergeRequests).toEqual([]);
    });

    it("says to look at the pull request when the merge request fails", async () => {
        gitHub.refusesToMerge = true;

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow("The merge request failed");
        expect(console.log).not.toHaveBeenCalledWith(expect.stringContaining("Merged"));
    });

    it("says when the update was merged but the deploy failed", async () => {
        gitHub.deployRuns = [{ status: "completed", conclusion: "failure" }];

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow("Merged, but the deploy didn't work");
    });

    it.each([
        ["never finishes", [{ status: "in_progress" }]],
        ["never starts", []],
    ])("says when the update was merged but the deploy %s", async (_problem, deployRuns) => {
        gitHub.deployRuns = deployRuns;

        await expect(mergeTestedUpdate(workFolder)).rejects.toThrow("didn't finish");
        expect(gitHub.mergeRequests).toHaveLength(1);
    });

    it("says when main moved just before the merge", async () => {
        gitHub.mainCommitWhenMerged = "newer-main";

        await mergeTestedUpdate(workFolder);

        expect(console.log).toHaveBeenCalledWith(expect.stringContaining("main moved to newer-main"));
    });
});
