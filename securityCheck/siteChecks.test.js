import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHECKS, runChecksAndListFailures } from "./siteChecks.js";
import { MAIN, PACKAGE_FILES, SITE, UPDATE } from "./siteCopy.js";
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
    it("has the same commands as the root CLAUDE.md", () => {
        const [, commands] = readFileSync("CLAUDE.md", "utf8").match(/## Checks[^]*?```bash\n([^]*?)\n```/);

        expect(["npm ci", ...CHECKS]).toEqual(commands.split("\n"));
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

describe("testUpdateAndSaveRecord", () => {
    const MAIN_COMMIT = "0123456789abcdef0123456789abcdef01234567";
    const NEW_VERSIONS_HASH = "7f5b27fab3a424d77c9c5d6d807cee0ead6a00ed";
    const MAIN_FILES = { "index.html": "home", "assets/page.js": "page" };

    beforeEach(() => {
        saveMainCommit(workFolder, MAIN_COMMIT);
        writeFileSync(path.join(workFolder, MAIN, "package-lock.json"), "old versions");
        writeFileSync(path.join(workFolder, UPDATE, "package-lock.json"), "new versions");
    });

    function answerWithBuiltFiles(updateFiles, { changeUpdateCopy = () => {}, getStatus = () => 0 } = {}) {
        answerSealedCommands((command, copyName, copyFolder) => {
            if (command === "npm run build") {
                const builtFiles = copyName === MAIN ? MAIN_FILES : updateFiles;
                for (const [file, contents] of Object.entries(builtFiles)) {
                    const builtFile = path.join(copyFolder, "build/client", file);
                    mkdirSync(path.dirname(builtFile), { recursive: true });
                    writeFileSync(builtFile, contents);
                }
                if (copyName === UPDATE) {
                    changeUpdateCopy(copyFolder);
                }
            }
            return getStatus(command, copyName);
        });
    }

    it("records what was tested, with no differences when the built files are the same", () => {
        answerWithBuiltFiles(MAIN_FILES);

        testUpdateAndSaveRecord(workFolder);

        expect(readTestRecord(workFolder)).toEqual({
            mainCommit: MAIN_COMMIT,
            hashesByChangedFile: { "package-lock.json": NEW_VERSIONS_HASH },
            failures: [],
            builtFileDifferences: [],
        });
    });

    it.each([
        ["changed", { ...MAIN_FILES, "assets/page.js": "PAGE" }, "assets/page.js"],
        ["added", { ...MAIN_FILES, "assets/new.js": "" }, "assets/new.js"],
        ["removed", { "index.html": "home" }, "assets/page.js"],
    ])("records a built file that was %s", (change, updateFiles, file) => {
        answerWithBuiltFiles(updateFiles);

        testUpdateAndSaveRecord(workFolder);

        expect(readTestRecord(workFolder).builtFileDifferences).toEqual([{ file, change }]);
    });

    it.each([
        ["file", "build/client/index.html"],
        ["folder", "build/client/assets"],
        ["built site", "build/client"],
        ["build folder", "build"],
    ])("won't compare a %s that links to the build without the update", (_kind, linkedPath) => {
        answerWithBuiltFiles(MAIN_FILES, {
            changeUpdateCopy: (copyFolder) => {
                rmSync(path.join(copyFolder, linkedPath), { recursive: true });
                symlinkSync(path.join(path.dirname(copyFolder), MAIN, linkedPath), path.join(copyFolder, linkedPath));
            },
        });

        expect(() => testUpdateAndSaveRecord(workFolder)).toThrow("isn't an ordinary");
        expect(() => readTestRecord(workFolder)).toThrow("Not merged");
    });

    it("records a failed check without comparing the built files", () => {
        answerWithBuiltFiles(MAIN_FILES, {
            getStatus: (command, copyName) => (command === "npm test" && copyName === UPDATE ? 1 : 0),
        });

        testUpdateAndSaveRecord(workFolder);

        expect(readTestRecord(workFolder)).toMatchObject({
            failures: [{ check: "npm test", isUpdateToBlame: true }],
            builtFileDifferences: null,
        });
    });

    it.each([
        [
            "a build fails",
            { getStatus: (command) => (command === "npm run build" ? 1 : 0) },
            MAIN_FILES,
            "didn't build",
        ],
        ["a build makes no files", { changeUpdateCopy: makeEmptyBuiltSite }, {}, "made no files"],
    ])("leaves no record, not even an old one, when %s", (_problem, options, updateFiles, reason) => {
        answerWithBuiltFiles(MAIN_FILES);
        testUpdateAndSaveRecord(workFolder);
        answerWithBuiltFiles(updateFiles, options);

        expect(() => testUpdateAndSaveRecord(workFolder)).toThrow(reason);
        expect(() => readTestRecord(workFolder)).toThrow("Not merged");
    });

    function makeEmptyBuiltSite(copyFolder) {
        mkdirSync(path.join(copyFolder, "build/client"), { recursive: true });
    }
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
