import { execFile } from "node:child_process";
import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { rm } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import axe from "axe-core";
import { JSDOM } from "jsdom";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findAddresses } from "../linkedAddresses.js";
import { EXPECTED_PAGES, NOT_FOUND_TITLE } from "./expectedPages.js";

const BUILD_TIMEOUT_MS = 120_000;
const TEST_BUILD_FOLDER = "build/test";
const PUBLISHED_FOLDER = path.join(TEST_BUILD_FOLDER, "client");
const PLACEHOLDER_ORIGIN = "https://example.com";
const PAGE_FILES = [...Object.keys(EXPECTED_PAGES).map(getPageFile), "404.html"];

describe("the built site", () => {
    beforeAll(async () => {
        await promisify(execFile)(process.execPath, ["node_modules/@react-router/dev/bin.cjs", "build"], {
            env: {
                ...process.env,
                NODE_ENV: "production",
                VITEST: "",
                BUILD_DIRECTORY: TEST_BUILD_FOLDER,
            },
        });
    }, BUILD_TIMEOUT_MS);

    afterAll(() => rm(TEST_BUILD_FOLDER, { recursive: true, force: true }));

    it("has a folder with an index.html for every page, and nothing else but 404.html", () => {
        expect(globSync("**/*.html", { cwd: PUBLISHED_FOLDER }).sort()).toEqual([...PAGE_FILES].sort());
    });

    it.each(Object.entries(EXPECTED_PAGES))(
        "has the title, language and content of %s in its file",
        (address, { title }) => {
            const { document } = readPage(getPageFile(address));

            expect(document.head.querySelector("title").textContent).toBe(title);
            expect(document.documentElement.lang).toBe("en");
            expect(document.querySelector("main").childElementCount).toBeGreaterThan(0);
        },
    );

    it.each(Object.keys(EXPECTED_PAGES))("tells search engines the real address of %s", (address) => {
        const { document } = readPage(getPageFile(address));

        expect(findCanonicalAddresses(document)).toEqual([
            `https://www.keyboardsanddice.com${path.posix.join(address, "/")}`,
        ]);
    });

    it("gives search engines no real address for the Page Not Found page", () => {
        const { document } = readPage("404.html");

        expect(findCanonicalAddresses(document)).toEqual([]);
    });

    it("has the Page Not Found page as 404.html", () => {
        const { document } = readPage("404.html");

        expect(document.head.querySelector("title").textContent).toBe(NOT_FOUND_TITLE);
    });

    it.each(Object.entries(EXPECTED_PAGES))("has a link preview for %s", (address, { title }) => {
        const { document } = readPage(getPageFile(address));

        const description = readMetaContent(document, "name", "description");
        const pictureUrl = new URL(readMetaContent(document, "property", "og:image"));
        expect(description).toMatch(/\.$/);
        expect(readMetaContent(document, "property", "og:title")).toBe(title);
        expect(readMetaContent(document, "property", "og:description")).toBe(description);
        expect(pictureUrl.origin).toBe("https://www.keyboardsanddice.com");
        expect(pictureUrl.pathname).toMatch(/\.jpg$/);
        expect(isPublished(pictureUrl.pathname)).toBe(true);
    });

    it("describes every page differently", () => {
        const descriptions = Object.keys(EXPECTED_PAGES).map((address) =>
            readMetaContent(readPage(getPageFile(address)).document, "name", "description"),
        );

        expect(new Set(descriptions).size).toBe(descriptions.length);
    });

    it.each(PAGE_FILES)("has no serious accessibility problems in %s", async (htmlFile) => {
        const page = readPage(htmlFile);
        page.eval(axe.source);

        const { violations } = await page.axe.run({
            resultTypes: ["violations"],
            rules: { "color-contrast": { enabled: false } },
        });

        const seriousProblems = violations
            .filter(({ impact }) => ["serious", "critical"].includes(impact))
            .map(({ id, nodes }) => `${id}: ${nodes[0].html}`);
        expect(seriousProblems).toEqual([]);
    });

    it.each(PAGE_FILES)(
        "names every picture in %s, and leaves backgrounds and the sides of boxes unnamed",
        (htmlFile) => {
            const { document } = readPage(htmlFile);

            const pictures = [...document.images];
            const decorativePictures = pictures.filter((image) =>
                image.matches(".background-image, .box-top, .box-side"),
            );
            const meaningfulPictures = pictures.filter((image) => !decorativePictures.includes(image));
            expect(decorativePictures.filter((image) => image.getAttribute("alt") !== "")).toEqual([]);
            expect(meaningfulPictures.filter((image) => !image.alt || image.alt.includes("undefined"))).toEqual([]);
        },
    );

    it("prints supply cards for four players until the page has loaded", () => {
        const { document } = readPage("darkham/print-and-play-scenario/index.html");

        expect(document.querySelectorAll("img[src*='Food']")).toHaveLength(4);
    });

    it("points every local href, src and srcset in the built HTML at a file that exists", () => {
        const htmlFiles = globSync("**/*.html", { cwd: PUBLISHED_FOLDER });
        const localAddresses = new Set(
            htmlFiles.flatMap((htmlFile) =>
                findLocalAddresses(readPage(htmlFile).document, new URL(htmlFile, PLACEHOLDER_ORIGIN)),
            ),
        );

        expect(localAddresses).toContain("/spaceTheConvergence.xml");
        expect([...localAddresses].filter((address) => !isPublished(address))).toEqual([]);
    });

    it("gives the site its name on a phone's home screen", () => {
        const { name, short_name: shortName } = readManifest();

        expect(name).toBe("Keyboards & Dice");
        expect(shortName).toBe("Keyboards & Dice");
    });

    it("points every icon in the web manifest at a file that exists", () => {
        const { icons } = readManifest();
        const manifestUrl = new URL("site.webmanifest", PLACEHOLDER_ORIGIN);
        const iconAddresses = icons.map(({ src }) => new URL(src, manifestUrl).pathname);

        expect(iconAddresses.filter((address) => !isPublished(address))).toEqual([]);
    });

    function readPage(htmlFile) {
        return new JSDOM(readFileSync(path.join(PUBLISHED_FOLDER, htmlFile), "utf8"), { runScripts: "outside-only" })
            .window;
    }

    function readManifest() {
        return JSON.parse(readFileSync(path.join(PUBLISHED_FOLDER, "site.webmanifest"), "utf8"));
    }

    function isPublished(address) {
        const file = path.join(PUBLISHED_FOLDER, decodeURIComponent(address));
        return existsSync(file) && (statSync(file).isFile() || existsSync(path.join(file, "index.html")));
    }
});

function getPageFile(address) {
    return path.join(address, "index.html").slice(1);
}

function readMetaContent(document, attribute, name) {
    return document.head.querySelector(`meta[${attribute}="${name}"]`)?.content;
}

function findCanonicalAddresses(document) {
    return [...document.head.querySelectorAll("link[rel='canonical']")].map((link) => link.href);
}

function findLocalAddresses(document, pageUrl) {
    return findAddresses(document)
        .map((address) => new URL(address, pageUrl))
        .filter((url) => url.origin === PLACEHOLDER_ORIGIN)
        .map((url) => url.pathname);
}
