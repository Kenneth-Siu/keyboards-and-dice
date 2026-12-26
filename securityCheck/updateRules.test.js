import { describe, expect, it } from "vitest";
import { findProblems, summarizeChanges } from "./updateRules.js";

const PIN = { "dice@<1.1.0": "1.1.0" };

function makeFault(version, url, packageName = "dice") {
    return { packageName, version, url };
}

function makeState(faults, overrides) {
    return { faults, packageJson: { name: "site", ...(overrides && { overrides }) } };
}

describe("findProblems", () => {
    it.each([
        ["fixes a fault", makeState([makeFault("1.0.0", "a")]), makeState([])],
        ["fixes a fault with a pin", makeState([makeFault("1.0.0", "a")]), makeState([], PIN)],
        [
            "fixes one of two faults with a new version",
            makeState([makeFault("1.0.0", "a"), makeFault("1.0.0", "b")]),
            makeState([makeFault("1.0.5", "b")]),
        ],
        ["takes out a pin that isn't needed", makeState([], PIN), makeState([])],
    ])("accepts an update that %s", (_title, before, after) => {
        expect(findProblems(before, after)).toEqual([]);
    });

    it.each([
        [
            "changes nothing",
            makeState([makeFault("1.0.0", "a")]),
            makeState([makeFault("1.0.0", "a")]),
            "the faults would still be there",
        ],
        [
            "brings back a fault when a pin is taken out",
            makeState([], PIN),
            makeState([makeFault("1.0.0", "a")]),
            "dice 1.0.0 would be faulty",
        ],
        [
            "swaps a fault for another package's",
            makeState([makeFault("1.0.0", "a")]),
            makeState([makeFault("3.0.0", "b", "card")]),
            "card 3.0.0 would be faulty",
        ],
        [
            "adds a second faulty version",
            makeState([makeFault("2.0.0", "a")], PIN),
            makeState([makeFault("2.0.0", "a"), makeFault("1.0.0", "a")]),
            "more faulty versions would be installed",
        ],
        [
            "changes package.json outside the pins",
            makeState([makeFault("1.0.0", "a")]),
            { faults: [], packageJson: { name: "site", dependencies: { dice: "^2.0.0" } } },
            "it would change more in package.json than the pins",
        ],
    ])("rejects an update that %s", (_title, before, after, problem) => {
        expect(findProblems(before, after)).toEqual([problem]);
    });
});

describe("summarizeChanges", () => {
    it("tells apart the pins added, taken out and kept", () => {
        const before = makeState([], { "card@<2.0.0": "2.0.0", "dice@<1.1.0": "1.1.0", "board@<3.0.0": "3.0.0" });
        const after = makeState([], { "card@<2.0.0": "2.0.0", "dice@<1.2.0": "1.2.0", "board@<3.0.0": "3.0.1" });

        expect(summarizeChanges(before, after)).toEqual({
            faultsFixed: [],
            pinsAdded: ["dice@<1.2.0 to 1.2.0", "board@<3.0.0 to 3.0.1"],
            pinsTakenOut: ["dice@<1.1.0 to 1.1.0", "board@<3.0.0 to 3.0.0"],
            packageNamesOfKeptPins: ["card"],
        });
    });

    it("doesn't count a fault as fixed when the new version has it too", () => {
        const before = makeState([makeFault("1.0.0", "a"), makeFault("1.0.0", "b")]);
        const after = makeState([makeFault("1.0.5", "b")]);

        expect(summarizeChanges(before, after).faultsFixed).toEqual([makeFault("1.0.0", "a")]);
    });
});
