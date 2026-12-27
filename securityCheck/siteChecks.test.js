import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHECKS, runBrowserTestsOnMain, runChecksAndListFailures } from "./siteChecks.js";
import { MAIN, PACKAGE_FILES, SITE, UPDATE } from "./siteCopy.js";
import { canMergeWithoutOwner, compareSavedSites, getApprovalCode, getPicturesFolder } from "./siteComparison.js";
import { buildSiteAndFindPackagesOnIt } from "./siteSources.js";
import { readTestRecord, saveMainCommit, testUpdateAndSaveRecord } from "./testRecord.js";

vi.mock("node:child_process", () => ({ execFileSync: vi.fn(), spawnSync: vi.fn() }));

let workFolder;

beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    workFolder = mkdtempSync(path.join(tmpdir(), "site-checks-"));
    mkdirSync(path.join(workFolder, SITE));
    for (const folder of [MAIN, UPDATE]) {
        mkdirSync(path.join(workFolder, folder));
        for (const file of PACKAGE_FILES) {
            writeFileSync(path.join(workFolder, folder, file), "");
        }
    }
});

afterEach(() => {
    vi.resetAllMocks();
    rmSync(workFolder, { recursive: true });
});

function answerSealedCommands(getStatus) {
    spawnSync.mockImplementation((_script, [copyFolder, ...command]) => ({
        status: getStatus(command.join(" "), path.basename(copyFolder), copyFolder),
    }));
}

describe("CHECKS", () => {
    it("has the same commands as the root CLAUDE.md, and the browser tests", () => {
        const [, commands] = readFileSync("CLAUDE.md", "utf8").match(/## Checks[^]*?```bash\n([^]*?)\n```/);

        expect(["npm ci", ...CHECKS]).toEqual([...commands.split("\n"), "npm run test:browser"]);
    });
});

describe("runChecksAndListFailures", () => {
    it("lists nothing when every check passes, after installing with install scripts off", () => {
        answerSealedCommands(() => 0);

        expect(runChecksAndListFailures(workFolder)).toEqual([]);
        expect(execFileSync.mock.calls.map(([program, programArguments]) => [program, ...programArguments])).toEqual([
            ["npm", "ci", "--ignore-scripts"],
        ]);
    });

    it("blames the update only for a check that passes on main", () => {
        const failures = { [UPDATE]: ["npm run lint", "npm test"], [MAIN]: ["npm test"] };
        answerSealedCommands((command, copyName) => (failures[copyName].includes(command) ? 1 : 0));

        expect(runChecksAndListFailures(workFolder)).toEqual([
            { check: "npm run lint", isUpdateToBlame: true },
            { check: "npm test", isUpdateToBlame: false },
        ]);
    });

    it("counts a check that was stopped for taking too long as failed", () => {
        answerSealedCommands((command, copyName) => (command === "npm test" && copyName === UPDATE ? null : 0));

        expect(runChecksAndListFailures(workFolder)).toEqual([{ check: "npm test", isUpdateToBlame: true }]);
    });

    it("runs no check when the copy isn't closed off", () => {
        answerSealedCommands(() => 1);

        expect(() => runChecksAndListFailures(workFolder)).toThrow("can't be run safely");
        expect(spawnSync).toHaveBeenCalledTimes(1);
    });
});

describe("runBrowserTestsOnMain", () => {
    it("says that tests which took too long were stopped, not that they failed", () => {
        answerSealedCommands((command) => (command === "npm run test:browser" ? null : 0));

        expect(runBrowserTestsOnMain(workFolder)).toBe(false);
        expect(console.log).toHaveBeenCalledWith(expect.stringMatching(/on main: stopped/));
    });

    it.each([
        ["passes when only the update would fail", UPDATE, true],
        ["fails when main does", MAIN, false],
    ])("%s", (_result, failingCopyName, hasPassed) => {
        answerSealedCommands((command, copyName) =>
            command === "npm run test:browser" && copyName === failingCopyName ? 1 : 0,
        );

        expect(runBrowserTestsOnMain(workFolder)).toBe(hasPassed);
    });
});

describe("testUpdateAndSaveRecord", () => {
    const MAIN_COMMIT = "0123456789abcdef0123456789abcdef01234567";
    const NEW_VERSIONS_HASH = "7f5b27fab3a424d77c9c5d6d807cee0ead6a00ed";
    const MAIN_FILES = { "index.html": "home", "assets/page-abcd1234.js": "page" };
    const LOOKS = { "home.html": "home", "home.png": "look", "about.png": "about" };
    const FILES_WITH_NEW_SCRIPT = { "index.html": "home", "assets/page-efgh5678.js": "PAGE" };

    beforeEach(() => {
        saveMainCommit(workFolder, MAIN_COMMIT);
        writeFileSync(path.join(workFolder, MAIN, "package-lock.json"), "old versions");
        writeFileSync(path.join(workFolder, UPDATE, "package-lock.json"), "new versions");
    });

    function answerSiteCommands(
        updateFiles,
        {
            changeUpdateCopy = () => {},
            getStatus = () => 0,
            mainAgainLooks = LOOKS,
            updateLooks = LOOKS,
            changeCopyWithUpdateLooks = () => {},
        } = {},
    ) {
        const looks = { main: LOOKS, "main-again": mainAgainLooks, update: updateLooks };
        answerSealedCommands((command, copyName, copyFolder) => {
            if (command === "npm run build") {
                writeFiles(path.join(copyFolder, "build/client"), copyName === MAIN ? MAIN_FILES : updateFiles);
                if (copyName === UPDATE) {
                    changeUpdateCopy(copyFolder);
                }
            }
            if (command.includes("looks/playwright.config.js")) {
                const looksFolder = command.match(/LOOKS_FOLDER=(\S+)/)[1];
                writeFiles(path.join(copyFolder, looksFolder), looks[path.basename(looksFolder)]);
                if (looksFolder === "compared/looks/update") {
                    changeCopyWithUpdateLooks(copyFolder);
                }
            }
            if (command.includes("looks/drawDifferences.js")) {
                drawPictures(copyFolder, command.split("looks/drawDifferences.js ")[1].split(" "));
            }
            return getStatus(command, copyName);
        });
    }

    function drawPictures(copyFolder, [beforeFolder, afterFolder, picturesFolder, ...files]) {
        const readLook = (looksFolder, file) => {
            const lookFile = path.join(copyFolder, looksFolder, file);
            return existsSync(lookFile) ? readFileSync(lookFile, "utf8") : "nothing";
        };
        const pictures = files.map((file) => [file, `${readLook(beforeFolder, file)}, ${readLook(afterFolder, file)}`]);
        writeFiles(path.join(copyFolder, picturesFolder), Object.fromEntries(pictures));
    }

    function writeFiles(folder, contentsByFile) {
        for (const [file, contents] of Object.entries(contentsByFile)) {
            mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
            writeFileSync(path.join(folder, file), contents);
        }
    }

    function readPicture(file) {
        return readFileSync(path.join(getPicturesFolder(workFolder), file), "utf8");
    }

    function listSealedCommands() {
        return spawnSync.mock.calls.map(([, [copyFolder, ...command]]) => [
            path.basename(copyFolder),
            command.join(" "),
        ]);
    }

    it("records what was tested, and takes no screenshots when the built files are the same", () => {
        answerSiteCommands(MAIN_FILES);

        testUpdateAndSaveRecord(workFolder);

        expect(readTestRecord(workFolder)).toEqual({
            mainCommit: MAIN_COMMIT,
            hashesByChangedFile: { "package-lock.json": NEW_VERSIONS_HASH },
            failures: [],
        });
        expect(canMergeWithoutOwner(compareSavedSites(workFolder))).toBe(true);
        expect(listSealedCommands().filter(([, command]) => command.includes("looks/"))).toEqual([]);
    });

    it("takes every screenshot with main's packages, the update's last, when a script changed", () => {
        answerSiteCommands(FILES_WITH_NEW_SCRIPT);

        testUpdateAndSaveRecord(workFolder);

        const looksCommands = listSealedCommands().filter(([, command]) => command.includes("looks/"));
        expect(looksCommands.map(([copyName, command]) => [copyName, command.match(/\w+_FOLDER=\S+/g)])).toEqual([
            [MAIN, ["PUBLISHED_FOLDER=compared/sites/main", "LOOKS_FOLDER=compared/looks/main"]],
            [MAIN, ["PUBLISHED_FOLDER=compared/sites/main", "LOOKS_FOLDER=compared/looks/main-again"]],
            [MAIN, ["PUBLISHED_FOLDER=compared/sites/update", "LOOKS_FOLDER=compared/looks/update"]],
        ]);
        expect(canMergeWithoutOwner(compareSavedSites(workFolder))).toBe(true);
    });

    it("lists a new file that isn't a script", () => {
        answerSiteCommands({ ...MAIN_FILES, "robots.txt": "new" });

        testUpdateAndSaveRecord(workFolder);

        const comparison = compareSavedSites(workFolder);
        expect(comparison.contentDifferences).toEqual([{ file: "robots.txt", change: "added" }]);
        expect(canMergeWithoutOwner(comparison)).toBe(false);
    });

    it("lists the screenshots that differ, and draws only those, with main's packages", () => {
        answerSiteCommands(FILES_WITH_NEW_SCRIPT, {
            updateLooks: { ...LOOKS, "home.png": "new look", "home-02.png": "new part" },
        });

        testUpdateAndSaveRecord(workFolder);

        const comparison = compareSavedSites(workFolder);
        expect(comparison).toEqual({
            differencesInMain: [],
            contentDifferences: [],
            lookDifferences: [
                { file: "home-02.png", change: "added" },
                { file: "home.png", change: "changed" },
            ],
        });
        expect(canMergeWithoutOwner(comparison)).toBe(false);
        const [drawingCommand, ...otherDrawingCommands] = listSealedCommands().filter(([, command]) =>
            command.includes("looks/drawDifferences.js"),
        );
        expect(drawingCommand).toEqual([MAIN, expect.stringMatching(/ pictures home-02\.png home\.png$/)]);
        expect(otherDrawingCommands).toEqual([]);
        expect(readPicture("home.png")).toBe("look, new look");
        expect(readPicture("home-02.png")).toBe("nothing, new part");
    });

    it("keeps main's screenshots as they were, even if the update's scripts change them in the copy", () => {
        answerSiteCommands(FILES_WITH_NEW_SCRIPT, {
            updateLooks: { ...LOOKS, "home.png": "new look" },
            changeCopyWithUpdateLooks: (copyFolder) => {
                writeFiles(path.join(copyFolder, "compared/looks/main"), { "home.png": "new look" });
            },
        });

        testUpdateAndSaveRecord(workFolder);

        expect(compareSavedSites(workFolder).lookDifferences).toEqual([{ file: "home.png", change: "changed" }]);
    });

    it("doesn't blame the update when main's screenshots don't match each other", () => {
        answerSiteCommands(FILES_WITH_NEW_SCRIPT, {
            mainAgainLooks: { ...LOOKS, "home.png": "another look" },
            updateLooks: { ...LOOKS, "home.png": "new look" },
        });

        testUpdateAndSaveRecord(workFolder);

        const comparison = compareSavedSites(workFolder);
        expect(comparison).toEqual({
            differencesInMain: [{ file: "home.png", change: "changed" }],
            contentDifferences: [],
            lookDifferences: [],
        });
        expect(canMergeWithoutOwner(comparison)).toBe(false);
    });

    it.each([
        ["file", "build/client/index.html"],
        ["folder", "build/client/assets"],
        ["built site", "build/client"],
        ["build folder", "build"],
    ])("won't compare a %s that links to the build without the update", (_kind, linkedPath) => {
        answerSiteCommands(MAIN_FILES, {
            changeUpdateCopy: (copyFolder) => {
                rmSync(path.join(copyFolder, linkedPath), { recursive: true });
                symlinkSync(path.join(path.dirname(copyFolder), MAIN, linkedPath), path.join(copyFolder, linkedPath));
            },
        });

        expect(() => testUpdateAndSaveRecord(workFolder)).toThrow("isn't an ordinary");
        expect(() => readTestRecord(workFolder)).toThrow("Not merged");
    });

    it("records a failed check without building the sites", () => {
        answerSiteCommands(MAIN_FILES, {
            getStatus: (command, copyName) => (command === "npm test" && copyName === UPDATE ? 1 : 0),
        });

        testUpdateAndSaveRecord(workFolder);

        expect(readTestRecord(workFolder)).toMatchObject({
            failures: [{ check: "npm test", isUpdateToBlame: true }],
        });
        expect(listSealedCommands().filter(([, command]) => command === "npm run build")).toEqual([]);
    });

    it.each([
        [
            "a build fails",
            { getStatus: (command) => (command === "npm run build" ? 1 : 0) },
            MAIN_FILES,
            "didn't build",
        ],
        ["a build makes no files", { changeUpdateCopy: makeEmptyBuiltSite }, {}, "There are no files in"],
        [
            "the screenshots can't be taken",
            { getStatus: (command) => (command.includes("looks/") ? 1 : 0) },
            FILES_WITH_NEW_SCRIPT,
            "couldn't be taken",
        ],
        [
            "the pictures can't be drawn",
            {
                updateLooks: { ...LOOKS, "home.png": "new look" },
                getStatus: (command) => (command.includes("looks/drawDifferences.js") ? 1 : 0),
            },
            FILES_WITH_NEW_SCRIPT,
            "couldn't be drawn",
        ],
    ])("leaves no record, not even an old one, when %s", (_problem, options, updateFiles, reason) => {
        answerSiteCommands(MAIN_FILES);
        testUpdateAndSaveRecord(workFolder);
        answerSiteCommands(updateFiles, options);

        expect(() => testUpdateAndSaveRecord(workFolder)).toThrow(reason);
        expect(() => readTestRecord(workFolder)).toThrow("Not merged");
    });

    function makeEmptyBuiltSite(copyFolder) {
        mkdirSync(path.join(copyFolder, "build/client"), { recursive: true });
    }
});

describe("getApprovalCode", () => {
    const LOOK_DIFFERENCES = [{ file: "print.pdf", change: "changed" }];
    const VERSIONS = { "package-lock.json": "lock-hash" };

    beforeEach(() => {
        for (const siteName of [MAIN, UPDATE]) {
            mkdirSync(path.join(workFolder, "compared/looks", siteName), { recursive: true });
            saveLook(siteName, `${siteName} look`);
        }
    });

    function saveLook(siteName, contents) {
        writeFileSync(path.join(workFolder, "compared/looks", siteName, "print.pdf"), contents);
    }

    it("stays the same when only the date a page was printed differs", () => {
        saveLook(UPDATE, "/CreationDate (D:20260101) look");
        const code = getApprovalCode(workFolder, LOOK_DIFFERENCES, VERSIONS);

        saveLook(UPDATE, "/CreationDate (D:20260202) look");

        expect(getApprovalCode(workFolder, LOOK_DIFFERENCES, VERSIONS)).toBe(code);
    });

    it.each([
        ["the look of main", () => saveLook(MAIN, "other look"), {}],
        ["the look of the update", () => saveLook(UPDATE, "other look"), {}],
        ["a tested version", () => {}, { versions: { "package-lock.json": "other-hash" } }],
        ["the list of differences", () => {}, { lookDifferences: [...LOOK_DIFFERENCES, { file: "home.png" }] }],
    ])("changes with %s", (_changed, change, { versions = VERSIONS, lookDifferences = LOOK_DIFFERENCES }) => {
        const code = getApprovalCode(workFolder, LOOK_DIFFERENCES, VERSIONS);

        change();

        expect(getApprovalCode(workFolder, lookDifferences, versions)).not.toBe(code);
    });
});

describe("buildSiteAndFindPackagesOnIt", () => {
    const LINKED_FILE_CONTENTS = JSON.stringify({ sources: ["../node_modules/dice/index.js"] });

    function answerWithBuiltSite(fillBuiltSite, buildStatus = 0) {
        answerSealedCommands((command, _copyName, copyFolder) => {
            if (!command.includes("react-router build")) {
                return 0;
            }
            const builtSiteFolder = path.join(copyFolder, "build/with-source-maps/client");
            mkdirSync(builtSiteFolder, { recursive: true });
            fillBuiltSite(builtSiteFolder, copyFolder);
            return buildStatus;
        });
    }

    function writeSourceMap(builtSiteFolder) {
        const sources = ["../node_modules/dice-bag/index.js", "../node_modules/@games/card/index.js"];
        writeFileSync(path.join(builtSiteFolder, "page.js.map"), JSON.stringify({ sources }));
    }

    function linkSourceMap(builtSiteFolder) {
        const linkedFile = path.join(workFolder, "outside.json");
        writeFileSync(linkedFile, LINKED_FILE_CONTENTS);
        symlinkSync(linkedFile, path.join(builtSiteFolder, "page.js.map"));
    }

    function linkBuildFolder(_builtSiteFolder, copyFolder) {
        const linkedSiteFolder = path.join(workFolder, "outside/with-source-maps/client");
        mkdirSync(linkedSiteFolder, { recursive: true });
        writeFileSync(path.join(linkedSiteFolder, "page.js.map"), LINKED_FILE_CONTENTS);
        rmSync(path.join(copyFolder, "build"), { recursive: true });
        symlinkSync(path.join(workFolder, "outside"), path.join(copyFolder, "build"));
    }

    it("finds the packages in the built scripts, and not one whose name only starts the same", () => {
        answerWithBuiltSite(writeSourceMap);

        const packageNames = buildSiteAndFindPackagesOnIt(workFolder, ["dice", "dice-bag", "@games/card", "card"]);

        expect(packageNames).toEqual(["dice-bag", "@games/card"]);
    });

    it("throws when the build fails", () => {
        answerWithBuiltSite(writeSourceMap, 1);

        expect(() => buildSiteAndFindPackagesOnIt(workFolder, ["dice"])).toThrow("exit status 1");
    });

    it("throws when the build makes no source maps", () => {
        answerWithBuiltSite(() => {});

        expect(() => buildSiteAndFindPackagesOnIt(workFolder, ["dice"])).toThrow("0 source files");
    });

    it.each([
        ["a source map", linkSourceMap],
        ["the build folder", linkBuildFolder],
    ])("throws when %s is a link to somewhere else", (_linked, fillBuiltSite) => {
        answerWithBuiltSite(fillBuiltSite);

        expect(() => buildSiteAndFindPackagesOnIt(workFolder, ["dice"])).toThrow("isn't an ordinary");
    });
});
