import { afterEach, describe, expect, it, vi } from "vitest";
import { explainUnsolvable, fetchFaultyRanges, isOldEnough, parseAudit, parseMinAgeDays } from "./npm.js";

const NOW = "2026-01-15T12:00:00.000Z";

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("isOldEnough", () => {
    it.each([
        ["exactly 7 days old", "2026-01-08T12:00:00.000Z", true],
        ["a moment under 7 days old", "2026-01-08T12:00:00.001Z", false],
        ["of unknown age", undefined, false],
        ["of unreadable age", "last week", false],
    ])("judges a version %s", (_title, publishDate, expected) => {
        vi.useFakeTimers({ now: new Date(NOW) });

        expect(isOldEnough(publishDate, 7)).toBe(expected);
    });
});

describe("parseMinAgeDays", () => {
    it("reads the number of days", () => {
        expect(parseMinAgeDays("7\n")).toBe(7);
    });

    it.each(["null\n", "0\n", "\n", "undefined\n"])("throws when npm says %j", (npmOutput) => {
        expect(() => parseMinAgeDays(npmOutput)).toThrow("min-release-age");
    });
});

describe("parseAudit", () => {
    const LOCK = {
        packages: {
            "node_modules/dice": { version: "1.0.0" },
            "node_modules/bag/node_modules/dice": { version: "2.0.0" },
            "node_modules/bag": { version: "1.0.0" },
        },
    };
    const ADVISORY = { title: "Loaded dice", severity: "high", url: "https://example.com/1", range: "<1.1.0" };
    const VULNERABILITIES = {
        dice: {
            name: "dice",
            nodes: ["node_modules/dice", "node_modules/bag/node_modules/dice"],
            via: [ADVISORY],
            effects: ["bag"],
        },
        bag: { name: "bag", nodes: ["node_modules/bag"], via: ["dice"], effects: ["table"] },
        table: { name: "table", nodes: [], via: ["bag"], effects: ["bag"] },
    };

    it("lists a fault for each installed version that has it, and not for the packages that only use it", () => {
        const { faults } = parseAudit(JSON.stringify({ vulnerabilities: VULNERABILITIES }), LOCK);

        expect(faults).toEqual([
            {
                packageName: "dice",
                version: "1.0.0",
                title: "Loaded dice",
                severity: "high",
                url: "https://example.com/1",
            },
        ]);
    });

    it("finds every package that uses a faulty one, however far away", () => {
        const { findDependents } = parseAudit(JSON.stringify({ vulnerabilities: VULNERABILITIES }), LOCK);

        expect(findDependents("dice")).toEqual(["bag", "table"]);
    });

    it("throws with npm's own words when there's no list of faults", () => {
        expect(() => parseAudit('{"message":"the registry is down"}', LOCK)).toThrow("the registry is down");
    });
});

describe("explainUnsolvable", () => {
    it.each([
        ["npm error code ETARGET\nnpm error notarget No matching version\n", "No matching version"],
        ["npm error code ERESOLVE\n", "ERESOLVE"],
    ])("explains when no versions fit: %j", (stderr, explanation) => {
        expect(explainUnsolvable({ stderr })).toContain(explanation);
    });

    it("explains when npm hangs", () => {
        expect(explainUnsolvable({ code: "ETIMEDOUT", stderr: "" })).toContain("didn't finish");
    });

    it.each([["npm error code ECONNRESET\n"], ["npm error code E500\n"], [undefined]])(
        "has no explanation for a failure of npm or its registry: %j",
        (stderr) => {
            expect(explainUnsolvable({ stderr })).toBeUndefined();
        },
    );
});

describe("fetchFaultyRanges", () => {
    it.each([
        [{ dice: [{ vulnerable_versions: "<1.1.0" }, { vulnerable_versions: "2.0.0" }] }, ["<1.1.0", "2.0.0"]],
        [{}, []],
    ])("reads the faulty versions from %j", async (answer, ranges) => {
        vi.stubGlobal("fetch", async () => Response.json(answer));

        expect(await fetchFaultyRanges("dice", ["1.0.0"])).toEqual(ranges);
    });

    it("throws when npm's registry answers with an error", async () => {
        vi.stubGlobal("fetch", async () => new Response("", { status: 503 }));

        await expect(fetchFaultyRanges("dice", ["1.0.0"])).rejects.toThrow("503");
    });
});
