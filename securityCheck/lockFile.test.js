import { describe, expect, it } from "vitest";
import { findChangedPackages, findRefusals } from "./lockFile.js";

function makeEntry(name, version, otherFields) {
    return {
        version,
        resolved: `https://registry.npmjs.org/${name}/-/${name.split("/").pop()}-${version}.tgz`,
        integrity: `sha512-${name}${version}`,
        ...otherFields,
    };
}

function findChanges(oldPackages, newPackages) {
    return findChangedPackages({ packages: { "": {}, ...oldPackages } }, { packages: { "": {}, ...newPackages } });
}

describe("findChangedPackages", () => {
    it("finds a new version, and the version it replaces", () => {
        const oldPackages = {
            "node_modules/dice": makeEntry("dice", "1.0.0"),
            "node_modules/card": makeEntry("card", "1.0.0"),
        };
        const newPackages = { ...oldPackages, "node_modules/dice": makeEntry("dice", "1.1.0") };

        expect(findChanges(oldPackages, newPackages)).toMatchObject([
            { name: "dice", version: "1.1.0", previousPackage: { version: "1.0.0" } },
        ]);
    });

    it("compares a package in a new place with the newest version in use", () => {
        const oldPackages = {
            "node_modules/@games/dice": makeEntry("@games/dice", "1.9.0"),
            "node_modules/card/node_modules/@games/dice": makeEntry("@games/dice", "1.10.0"),
        };
        const newPackages = {
            ...oldPackages,
            "node_modules/board/node_modules/@games/dice": makeEntry("@games/dice", "2.0.0"),
        };

        expect(findChanges(oldPackages, newPackages)).toMatchObject([
            { name: "@games/dice", version: "2.0.0", previousPackage: { version: "1.10.0" } },
        ]);
    });

    it("compares a package with the version in the same place, even when a newer one is in use elsewhere", () => {
        const oldPackages = {
            "node_modules/dice": makeEntry("dice", "1.0.0"),
            "node_modules/bag/node_modules/dice": makeEntry("dice", "2.0.0"),
        };
        const newPackages = { ...oldPackages, "node_modules/dice": makeEntry("dice", "1.1.0") };

        expect(findChanges(oldPackages, newPackages)).toMatchObject([
            { version: "1.1.0", previousPackage: { version: "1.0.0" } },
        ]);
    });

    it("lists a package once when it's installed in two places", () => {
        const newPackages = {
            "node_modules/dice": makeEntry("dice", "1.0.0"),
            "node_modules/bag/node_modules/dice": makeEntry("dice", "1.0.0"),
        };

        expect(findChanges({}, newPackages)).toHaveLength(1);
    });

    it("finds a package that wasn't in use before", () => {
        const [change] = findChanges({}, { "node_modules/dice": makeEntry("dice", "1.0.0") });

        expect(change).toMatchObject({ name: "dice", version: "1.0.0" });
        expect(change.previousPackage).toBeUndefined();
    });

    it("finds the same version with different contents", () => {
        const oldPackages = { "node_modules/dice": makeEntry("dice", "1.0.0") };
        const newPackages = { "node_modules/dice": makeEntry("dice", "1.0.0", { integrity: "sha512-other" }) };

        expect(findChanges(oldPackages, newPackages)).toHaveLength(1);
    });

    it("ignores a package that only moved or was removed", () => {
        const oldPackages = {
            "node_modules/dice": makeEntry("dice", "1.0.0"),
            "node_modules/card": makeEntry("card", "1.0.0"),
        };
        const newPackages = { "node_modules/board/node_modules/dice": makeEntry("dice", "1.0.0") };

        expect(findChanges(oldPackages, newPackages)).toEqual([]);
    });

    it("uses the real name of a package installed under another one", () => {
        const newPackages = { "node_modules/dice": makeEntry("@games/dice", "1.0.0", { name: "@games/dice" }) };

        expect(findChanges({}, newPackages)).toMatchObject([{ name: "@games/dice" }]);
    });
});

describe("findRefusals", () => {
    const dice = { name: "dice", ...makeEntry("dice", "1.1.0"), previousPackage: makeEntry("dice", "1.0.0") };

    it("accepts a package from npm's registry that's old enough", () => {
        expect(findRefusals(dice, { isOldEnough: true })).toEqual([]);
    });

    it.each([
        ["https://packages.example.com/dice/-/dice-1.1.0.tgz"],
        ["https://registry.npmjs.org/other/-/other-1.1.0.tgz"],
        ["git+ssh://git@github.com/games/dice.git#abc"],
        [undefined],
    ])("refuses a package that comes from %s", (resolved) => {
        expect(findRefusals({ ...dice, resolved }, { isOldEnough: true })).toEqual([
            "dice 1.1.0 doesn't come from npm's registry",
        ]);
    });

    it.each([["sha1-abc"], [undefined]])("refuses a package whose checksum is %s", (integrity) => {
        expect(findRefusals({ ...dice, integrity }, { isOldEnough: true })).toEqual([
            "dice 1.1.0 doesn't come from npm's registry",
        ]);
    });

    it.each([
        ["the version in use had none", makeEntry("dice", "1.0.0")],
        ["it wasn't in use before", undefined],
    ])("refuses an install script when %s", (_reason, previousPackage) => {
        expect(findRefusals({ ...dice, hasInstallScript: true, previousPackage }, { isOldEnough: true })).toEqual([
            "dice 1.1.0 newly runs a script when it's installed",
        ]);
    });

    it("accepts an install script that the version in use had too", () => {
        const previousPackage = makeEntry("dice", "1.0.0", { hasInstallScript: true });

        expect(findRefusals({ ...dice, hasInstallScript: true, previousPackage }, { isOldEnough: true })).toEqual([]);
    });

    it("refuses a version that's too new", () => {
        expect(findRefusals(dice, { isOldEnough: false })).toEqual(["dice 1.1.0 is too new, or its age can't be read"]);
    });
});
