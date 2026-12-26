import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHECKS, runChecksAndListFailures } from "./siteChecks.js";
import { MAIN, PACKAGE_FILES, SITE, UPDATE } from "./siteCopy.js";
import { buildSiteAndFindPackagesOnIt } from "./siteSources.js";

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

describe("buildSiteAndFindPackagesOnIt", () => {
    function answerWithSourceMap(buildStatus) {
        answerSealedCommands((command, _copyName, copyFolder) => {
            if (!command.includes("react-router build")) {
                return 0;
            }
            const builtSiteFolder = path.join(copyFolder, "build/with-source-maps/client");
            mkdirSync(builtSiteFolder, { recursive: true });
            const sources = ["../node_modules/dice-bag/index.js", "../node_modules/@games/card/index.js"];
            writeFileSync(path.join(builtSiteFolder, "page.js.map"), JSON.stringify({ sources }));
            return buildStatus;
        });
    }

    it("finds the packages in the built scripts, and not one whose name only starts the same", () => {
        answerWithSourceMap(0);

        const packageNames = buildSiteAndFindPackagesOnIt(workFolder, ["dice", "dice-bag", "@games/card", "card"]);

        expect(packageNames).toEqual(["dice-bag", "@games/card"]);
    });

    it("throws when the build fails", () => {
        answerWithSourceMap(1);

        expect(() => buildSiteAndFindPackagesOnIt(workFolder, ["dice"])).toThrow("exit status 1");
    });

    it("throws when the build makes no source maps", () => {
        answerSealedCommands(() => 0);

        expect(() => buildSiteAndFindPackagesOnIt(workFolder, ["dice"])).toThrow("0 source files");
    });
});
