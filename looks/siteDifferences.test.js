import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { findDifferences } from "./siteDifferences.js";

const HEAD =
    '<title>Home</title><meta name="description" content="All the cards."/>' +
    '<meta property="og:image" content="https://www.keyboardsanddice.com/assets/splash-11111111.jpg"/>';
const CODE =
    '<script type="module" src="/assets/Page One-aaaaaaaa.js"></script>' +
    '<link rel="modulepreload" href="/assets/Page One-aaaaaaaa.js"/>' +
    '<link rel="stylesheet" href="/assets/page-aaaaaaaa.css"/>' +
    '<script type="module" async="">import "/assets/Page One-aaaaaaaa.js";</script><script>start(1 < 2)</script>';
const BODY =
    '<h1>Cards</h1><a href="/about">About</a><img alt="A card" src="/assets/A%20Card%20(Front)-22222222.webp"/>' +
    '<img alt="" src="/assets/Night&#x27;s%20Edge-55555555.webp"/>';
const SITE = {
    "index.html": `${HEAD}${CODE}${BODY}`,
    "robots.txt": "robots",
    "assets/Page One-aaaaaaaa.js": "script",
    "assets/page-aaaaaaaa.css": "style",
    "assets/splash-11111111.jpg": "splash",
    "assets/A Card (Front)-22222222.webp": "card",
    "assets/Night's Edge-55555555.webp": "night",
};
const LOOKS = {
    "home.html": `${HEAD}${BODY}`,
    "home.png": "look",
    "print.pdf": "/CreationDate (D:2026) /ModDate (D:2026) paper",
};

let folder;

beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), "site-differences-"));
});

afterEach(() => {
    rmSync(folder, { recursive: true });
});

function compare({ site = SITE, looks = LOOKS }) {
    return findDifferences(saveSiteAndLooks("before", SITE, LOOKS), saveSiteAndLooks("after", site, looks));
}

function saveSiteAndLooks(name, site, looks) {
    const saved = { siteFolder: path.join(folder, name, "site"), looksFolder: path.join(folder, name, "looks") };
    writeFiles(saved.siteFolder, site);
    writeFiles(saved.looksFolder, looks);
    return saved;
}

function writeFiles(targetFolder, contentsByFile) {
    for (const [file, contents] of Object.entries(contentsByFile)) {
        mkdirSync(path.dirname(path.join(targetFolder, file)), { recursive: true });
        writeFileSync(path.join(targetFolder, file), contents);
    }
}

function omit(contentsByFile, omittedFile) {
    return Object.fromEntries(Object.entries(contentsByFile).filter(([file]) => file !== omittedFile));
}

function makeSiteWithChangedPage(search, replacement) {
    expect(SITE["index.html"]).toContain(search);
    return { ...SITE, "index.html": SITE["index.html"].replace(search, replacement) };
}

describe("findDifferences", () => {
    it("finds nothing when only styles, scripts, file addresses and the date of printing changed", () => {
        const site = {
            "index.html": SITE["index.html"]
                .replaceAll("aaaaaaaa", "bbbbbbbb")
                .replace("11111111", "33333333")
                .replace("22222222", "44444444")
                .replace("55555555", "66666666")
                .replace("start(1 < 2)", "begin()"),
            "robots.txt": "robots",
            "assets/Page One-bbbbbbbb.js": "new script",
            "assets/another-bbbbbbbb.js": "another script",
            "assets/page-bbbbbbbb.css": "new style",
            "assets/splash-33333333.jpg": "splash",
            "assets/A Card (Front)-44444444.webp": "card",
            "assets/Night's Edge-66666666.webp": "night",
        };
        const looks = { ...LOOKS, "print.pdf": "/CreationDate (D:2027) /ModDate (D:2027) paper" };

        const { contentDifferences, lookDifferences } = compare({
            site,
            looks: {
                ...looks,
                "home.html": looks["home.html"]
                    .replace("11111111", "33333333")
                    .replace("22222222", "44444444")
                    .replace("55555555", "66666666"),
            },
        });

        expect(contentDifferences).toEqual([]);
        expect(lookDifferences).toEqual([]);
    });

    it.each([
        ["words", "Cards</h1>", "All cards</h1>"],
        ["a link", "/about", "/elsewhere"],
        ["alt text", "A card", "Another card"],
        ["a description", "All the cards.", "Some cards."],
        ["a link preview's picture", "splash-11111111.jpg", "A%20Card%20(Front)-22222222.webp"],
        ["a script from another site", "<script>", '<script src="https://example.com/a.js">'],
        ["a script from another site, in single quotes", "<script>", "<script src='https://example.com/a.js'>"],
        ["a script from another site, without quotes", "<script>", "<script src=https://example.com/a.js>"],
        ["a script from another site, with spaces", "<script>", '<script src = "https://example.com/a.js">'],
        ["text after a script that ends in an unusual way", "</script><h1>", "</script/>Hello<h1>"],
        ["a style sheet from another site", "/assets/page-aaaaaaaa.css", "https://example.com/a-aaaaaaaa.css"],
        ["information for search engines", "<script>", '<script type="application/ld+json">'],
        ["information for search engines, in single quotes", "<script>", "<script type='application/ld+json'>"],
        ["a file that isn't there", "22222222.webp", "99999999.webp"],
        ["words that look like a script", 'alt="A card"', 'alt="<script>A card</script>"'],
    ])("finds a page with a change to %s", (_changed, search, replacement) => {
        const { contentDifferences } = compare({ site: makeSiteWithChangedPage(search, replacement) });

        expect(contentDifferences).toEqual([{ file: "index.html", change: expect.stringContaining("changed") }]);
    });

    it("shows the part of a page that changed", () => {
        const { contentDifferences } = compare({ site: makeSiteWithChangedPage("/about", "/elsewhere") });

        expect(contentDifferences[0].change).toBe(
            'changed:\n    before: <a href="/about">\n    after: <a href="/elsewhere">',
        );
    });

    it("finds a page whose elements only changed places", () => {
        const { contentDifferences } = compare({ site: makeSiteWithChangedPage("<h1>Cards</h1>", "</h1>Cards<h1>") });

        expect(contentDifferences).toEqual([
            { file: "index.html", change: "changed: the same pieces in another order or number" },
        ]);
    });

    it("finds a page that changed only after its scripts ran", () => {
        const looks = { ...LOOKS, "home.html": LOOKS["home.html"].replace("/about", "/elsewhere") };

        const { contentDifferences } = compare({ looks });

        expect(contentDifferences.map(({ file }) => file)).toEqual(["home.html, after its scripts ran"]);
    });

    it("finds a picture whose contents changed, on its own and on the page that shows it", () => {
        const { contentDifferences } = compare({
            site: { ...SITE, "assets/A Card (Front)-22222222.webp": "new card" },
        });

        expect(contentDifferences).toEqual([
            { file: "index.html", change: expect.stringContaining("A card") },
            { file: "assets/A Card (Front)-22222222.webp", change: "removed" },
            { file: "assets/A Card (Front)-22222222.webp", change: "added" },
            { file: "home.html, after its scripts ran", change: expect.stringContaining("A card") },
        ]);
    });

    it.each([
        ["a file with a fixed address", { ...SITE, "robots.txt": "new" }, "robots.txt", "changed"],
        ["a new page", { ...SITE, "new/index.html": "new" }, "new/index.html", "added"],
        ["a file that's gone", omit(SITE, "robots.txt"), "robots.txt", "removed"],
        ["a script with a fixed address", { ...SITE, "worker.js": "new" }, "worker.js", "added"],
    ])("finds a change to %s", (_changed, site, file, change) => {
        expect(compare({ site }).contentDifferences).toEqual([{ file, change }]);
    });

    it.each([
        ["a screenshot that changed", { ...LOOKS, "home.png": "new look" }, "home.png", "changed"],
        ["a screenshot that was added", { ...LOOKS, "home-02.png": "look" }, "home-02.png", "added"],
        ["a screenshot that's gone", omit(LOOKS, "home.png"), "home.png", "removed"],
        [
            "a printed page that changed",
            { ...LOOKS, "print.pdf": "/CreationDate (D:2026) /ModDate (D:2026) new paper" },
            "print.pdf",
            "changed",
        ],
    ])("finds %s", (_found, looks, file, change) => {
        expect(compare({ looks }).lookDifferences).toEqual([{ file, change }]);
    });

    it("throws rather than finding nothing when there are no screenshots", () => {
        mkdirSync(path.join(folder, "after/looks"), { recursive: true });

        expect(() => compare({ looks: {} })).toThrow("has no files in it");
    });
});
