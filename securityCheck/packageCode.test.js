import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { diffOldWithNew, findInstallScripts } from "./packageCode.js";

let packageFolder;

beforeEach(() => {
    packageFolder = mkdtempSync(path.join(tmpdir(), "package-code-"));
});

afterEach(() => rmSync(packageFolder, { recursive: true }));

function writeFiles(contentsByFile) {
    for (const [file, contents] of Object.entries(contentsByFile)) {
        mkdirSync(path.dirname(path.join(packageFolder, file)), { recursive: true });
        writeFileSync(path.join(packageFolder, file), contents);
    }
}

describe("findInstallScripts", () => {
    it("finds the scripts npm would run on install, and no others", () => {
        const scripts = { preinstall: "one", install: "two", postinstall: "three", test: "four" };
        writeFiles({ "package.json": JSON.stringify({ scripts }), "binding.gyp": "" });

        expect(findInstallScripts(packageFolder)).toEqual([
            "preinstall: one",
            "install: two",
            "postinstall: three",
            "binding.gyp",
        ]);
    });

    it("finds none in an empty folder", () => {
        expect(findInstallScripts(packageFolder)).toEqual([]);
    });
});

describe.skipIf(process.platform === "win32")("diffOldWithNew", () => {
    it("shows changed and added files, and leaves out source maps", () => {
        writeFiles({
            "old/index.js": "old code",
            "new/index.js": "new code",
            "new/.hidden/added.js": "added code",
            "new/index.js.map": '{"version":3,"mappings":"AAAA"}',
        });

        const { diff, unreadable } = diffOldWithNew(packageFolder);

        expect(diff).toContain("+new code");
        expect(diff).toContain("+added code");
        expect(diff).not.toContain("AAAA");
        expect(unreadable).toEqual([]);
    });

    it.each(["new/x.map/index.js", "new/code.map"])("shows code hidden in %s", (file) => {
        writeFiles({ "old/index.js": "", "new/index.js": "", [file]: "hidden code" });

        expect(diffOldWithNew(packageFolder).diff).toContain("+hidden code");
    });

    it.each([
        ["isn't text", { "old/index.js": "code", "new/index.js": "code\0" }],
        ["replaces a folder", { "old/lib/index.js": "code", "new/lib": "code" }],
    ])("names a file it can't show because it %s", (_reason, contentsByFile) => {
        writeFiles(contentsByFile);

        expect(diffOldWithNew(packageFolder).unreadable).toHaveLength(1);
    });
});
