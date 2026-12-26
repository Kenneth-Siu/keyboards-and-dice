import { describe, expect, it } from "vitest";
import { choosePins, getPinnedPackageName, removePinsOf, replacePins } from "./pins.js";

const OLD = "old enough";
const NEW = "too new";

function choose({ installedVersions = ["1.0.0"], ...otherFields }) {
    return choosePins({
        packageName: "dice",
        installedVersions,
        isDateOldEnough: (publishDate) => publishDate === OLD,
        ...otherFields,
    });
}

describe("choosePins", () => {
    it.each([
        {
            title: "the newest version that only differs from the first fixed one in its last number",
            publishDatesByVersion: {
                "1.0.0": OLD,
                "1.1.0": OLD,
                "1.1.9": OLD,
                "1.1.10": OLD,
                "1.2.0": OLD,
                "2.0.0": OLD,
            },
            faultyRanges: ["<1.1.0"],
            pins: { "dice@<1.1.0": "1.1.10" },
        },
        {
            title: "a version that isn't too new or a preview",
            publishDatesByVersion: { "1.0.0": OLD, "1.1.0-beta.1": OLD, "1.1.0": OLD, "1.1.1": NEW },
            faultyRanges: ["<=1.0.0"],
            pins: { "dice@<1.1.0": "1.1.0" },
        },
        {
            title: "a version with no fault of its own",
            publishDatesByVersion: { "1.0.0": OLD, "1.1.0": OLD, "1.1.1": OLD, "1.1.2": OLD },
            faultyRanges: ["<1.1.0", "1.1.2"],
            pins: { "dice@<1.1.0": "1.1.1" },
        },
        {
            title: "a version that fixes some faults when the fix for another is too new",
            publishDatesByVersion: { "1.0.0": OLD, "1.1.0": OLD, "1.2.0": NEW },
            faultyRanges: ["<1.1.0", "<1.2.0"],
            pins: { "dice@<1.1.0": "1.1.0" },
        },
        {
            title: "a newer version when only an older one is free of every fault",
            publishDatesByVersion: { "0.9.0": OLD, "1.0.0": OLD, "1.1.0": OLD },
            faultyRanges: [">=1.0.0 <1.1.0", ">=1.0.0"],
            pins: { "dice@>=1.0.0 <1.1.0": "1.1.0" },
        },
    ])("pins to $title", ({ publishDatesByVersion, faultyRanges, pins }) => {
        expect(choose({ publishDatesByVersion, faultyRanges })).toEqual({ pins, reasons: [] });
    });

    it("replaces only the faulty versions when older ones are safe", () => {
        const publishDatesByVersion = { "1.0.0": OLD, "2.0.0": OLD, "2.1.0": OLD, "2.2.0": OLD };

        const { pins } = choose({
            publishDatesByVersion,
            faultyRanges: [">=2.0.0 <2.2.0"],
            installedVersions: ["1.0.0", "2.1.0"],
        });

        expect(pins).toEqual({ "dice@>=2.0.0 <2.2.0": "2.2.0" });
    });

    it("gives each faulty major version its own pin, even when one has a fault with no fix", () => {
        const { pins } = choose({
            publishDatesByVersion: { "1.0.0": OLD, "1.0.1": OLD, "2.0.0": OLD, "2.0.1": OLD },
            faultyRanges: ["<1.0.1", ">=2.0.0 <2.0.1", ">=2.0.0"],
            installedVersions: ["1.0.0", "2.0.0"],
        });

        expect(pins).toEqual({ "dice@<1.0.1": "1.0.1", "dice@>=2.0.0 <2.0.1": "2.0.1" });
    });

    it("still pins one installed version when another has no fix", () => {
        const chosen = choose({
            publishDatesByVersion: { "1.0.0": OLD, "1.0.1": OLD, "2.0.0": OLD },
            faultyRanges: ["<1.0.1", ">=2.0.0"],
            installedVersions: ["1.0.0", "2.0.0"],
        });

        expect(chosen).toEqual({
            pins: { "dice@<1.0.1": "1.0.1" },
            reasons: ["no fixed version after 2.0.0 has been published"],
        });
    });

    it.each([
        ["is too new", { "1.0.0": OLD, "1.1.0": NEW }],
        ["has no known age", { "1.0.0": OLD, "1.1.0": undefined }],
        ["is too new, even if one further away isn't", { "1.0.0": OLD, "1.1.0": NEW, "2.0.0": OLD }],
    ])("waits when the closest fixed version %s", (_reason, publishDatesByVersion) => {
        expect(choose({ publishDatesByVersion, faultyRanges: ["<1.1.0"] })).toEqual({
            pins: {},
            reasons: ["the closest fixed version after 1.0.0, 1.1.0, is too new"],
        });
    });

    it.each([
        ["leaves a version that package.json asks for itself", "^1.0.0", {}, 1],
        ["pins a copy that package.json doesn't ask for", "^2.0.0", { "dice@<1.1.0": "1.1.0" }, 0],
    ])("%s", (_title, rangeInPackageJson, pins, reasonCount) => {
        const chosen = choose({
            publishDatesByVersion: { "1.0.0": OLD, "1.1.0": OLD, "2.0.0": OLD },
            faultyRanges: ["<1.1.0"],
            rangeInPackageJson,
        });

        expect(chosen.pins).toEqual(pins);
        expect(chosen.reasons).toHaveLength(reasonCount);
    });
});

describe("getPinnedPackageName", () => {
    it.each([
        ["dice@<1.1.0", "dice"],
        ["@games/dice@>=2.0.0 <2.2.0", "@games/dice"],
        ["@games/dice", "@games/dice"],
        ["dice", "dice"],
    ])("finds the name of the package that %s pins", (pinKey, packageName) => {
        expect(getPinnedPackageName(pinKey)).toBe(packageName);
    });
});

describe("removePinsOf", () => {
    it("removes every pin of one package, and no others", () => {
        const pins = { "dice@<1.1.0": "1.1.0", "dice@>=2.0.0 <2.0.1": "2.0.1", "dice-bag@<3.0.0": "3.0.0" };

        expect(removePinsOf("dice", pins)).toEqual({ "dice-bag@<3.0.0": "3.0.0" });
    });
});

describe("replacePins", () => {
    it("swaps the pins, in alphabetical order", () => {
        const packageJson = { name: "site", overrides: { "dice@<1.0.0": "1.0.0" } };

        const changed = replacePins(packageJson, { "dice@<1.1.0": "1.1.0", "card@<2.0.0": "2.0.0" });

        expect(JSON.stringify(changed)).toBe(
            '{"name":"site","overrides":{"card@<2.0.0":"2.0.0","dice@<1.1.0":"1.1.0"}}',
        );
    });

    it("leaves out the list of pins when there are none", () => {
        expect(replacePins({ name: "site", overrides: { dice: "1.0.0" } }, {})).toEqual({ name: "site" });
    });
});
