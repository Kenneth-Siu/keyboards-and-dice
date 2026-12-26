import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
    MISSING_ADDRESS,
    PUBLISHED_FOLDER,
    expect,
    expectPicturesToLoadWhileScrolling,
    expectSuppliesForTwoPlayers,
    findBlinkArchetype,
    openPage,
    showOnlyBlueRareCards,
    test,
} from "../browserTests/siteTest.js";
import { EXPECTED_PAGES } from "../src/expectedPages.js";

const { LOOKS_FOLDER } = process.env;
// Chromium can't draw a very tall screenshot correctly on every machine, so each page is taken in parts.
const PART_HEIGHT_PX = 2000;
const A4_WIDTH_MM = 210;
const PRINT_MARGIN_MM = 5;
const PRINT_MARGIN = `${PRINT_MARGIN_MM}mm`;
const PX_PER_MM = 96 / 25.4;
const PRINT_WIDTH_PX = Math.round((A4_WIDTH_MM - 2 * PRINT_MARGIN_MM) * PX_PER_MM);
const SCREEN_HEIGHT_PX = 800;

const PRINT_PAGES = [
    { name: "stc-print-and-play", address: "/stc/print-and-play" },
    { name: "darkham-print-and-play-player", address: "/darkham/print-and-play-player" },
    {
        name: "darkham-print-and-play-scenario-two-players",
        address: "/darkham/print-and-play-scenario?players=2",
        prepare: expectSuppliesForTwoPlayers,
    },
];

const SCREEN_PAGES = [
    ...Object.keys(EXPECTED_PAGES).map((address) => ({
        name: address.slice(1).replaceAll("/", "-") || "home",
        address,
        prepare: address === "/stc" ? waitForQuotation : undefined,
    })),
    { name: "stc-card-image-gallery-filtered", address: "/stc/card-image-gallery", prepare: filterCards },
    { name: "stc-rankings-filtered", address: "/stc/rankings", prepare: filterCards },
    { name: "stc-archetypes-open", address: "/stc/archetypes", prepare: openArchetype },
    { name: "page-not-found", address: MISSING_ADDRESS },
];

test.beforeEach(({ page }) => page.addInitScript(() => (Math.random = () => 0)));

for (const { name, address, prepare } of SCREEN_PAGES) {
    test(`takes ${name}`, async ({ page }, { project }) => {
        skipIfNotBuilt(address);
        await openPage(page, address);
        await prepare?.(page);
        await saveLooks(page, `${project.name}-${name}`);
    });
}

for (const { name, address, prepare } of PRINT_PAGES) {
    test(`takes ${name} as it prints`, async ({ page }, { project }) => {
        test.skip(project.name !== "desktop", "paper is the same width everywhere");
        skipIfNotBuilt(address);
        await page.setViewportSize({ width: PRINT_WIDTH_PX, height: SCREEN_HEIGHT_PX });
        await page.emulateMedia({ media: "print" });
        await openPage(page, address);
        await prepare?.(page);
        await saveLooks(page, `print-${name}`);
        await page.pdf({
            path: path.join(LOOKS_FOLDER, `print-${name}.pdf`),
            format: "A4",
            margin: { top: PRINT_MARGIN, right: PRINT_MARGIN, bottom: PRINT_MARGIN, left: PRINT_MARGIN },
        });
    });
}

function skipIfNotBuilt(address) {
    const { pathname } = new URL(address, "http://localhost");
    const isBuilt = address === MISSING_ADDRESS || existsSync(path.join(PUBLISHED_FOLDER, pathname, "index.html"));
    test.skip(!isBuilt, "this site doesn't have the page");
}

function waitForQuotation(page) {
    return expect(page.locator(".karn-quotation")).not.toBeEmpty();
}

function filterCards(page) {
    return showOnlyBlueRareCards(page, (control) => control.click());
}

async function openArchetype(page) {
    const { button, description } = findBlinkArchetype(page);
    await button.click();
    await expect(description).toBeVisible();
}

async function saveLooks(page, name) {
    mkdirSync(LOOKS_FOLDER, { recursive: true });
    await expectPicturesToLoadWhileScrolling(page);
    // React takes its loading markers out up to a few seconds after the page works, so the HTML would vary without this.
    await expect(page.locator("template")).toHaveCount(0);
    writeFileSync(path.join(LOOKS_FOLDER, `${name}.html`), await page.content());
    const { width, height } = await page.evaluate(settlePage);
    // Playwright's own screenshots don't have optimizeForSpeed, and take about twice as long.
    const browserSession = await page.context().newCDPSession(page);
    for (let top = 0, part = 1; top < height; top += PART_HEIGHT_PX, part++) {
        const { data } = await browserSession.send("Page.captureScreenshot", {
            captureBeyondViewport: true,
            optimizeForSpeed: true,
            clip: { x: 0, y: top, width, height: Math.min(PART_HEIGHT_PX, height - top), scale: 1 },
        });
        writeFileSync(path.join(LOOKS_FOLDER, `${name}-${String(part).padStart(2, "0")}.png`), data, "base64");
    }
}

function settlePage() {
    for (const animation of document.getAnimations()) {
        animation.finish();
    }
    // Chromium draws a placeholder behind a loaded card only some of the time, which shows at the rounded corners.
    for (const image of document.images) {
        image.style.backgroundImage = "none";
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    const { scrollWidth, scrollHeight } = document.documentElement;
    return { width: scrollWidth, height: scrollHeight };
}
