import { test as playwrightTest, expect } from "@playwright/test";
import { startGitHubPagesServer } from "./siteServer.js";

export const PUBLISHED_FOLDER = process.env.PUBLISHED_FOLDER ?? "build/client";
const SCRIPTS_TIMEOUT_MS = 20_000;
const OUTSIDE_PAGE_STAND_IN = "<!doctype html><title>Another website</title>";
const OUTSIDE_PICTURE_STAND_IN = '<svg xmlns="http://www.w3.org/2000/svg" width="750" height="1050"></svg>';

export const MISSING_ADDRESS = "/stc/nope";

export { expect };

export const test = playwrightTest.extend({
    siteOrigin: [
        // eslint-disable-next-line no-empty-pattern
        async ({}, runTests) => {
            const server = await startGitHubPagesServer(PUBLISHED_FOLDER);
            await runTests(server.origin);
            server.stop();
        },
        { scope: "worker" },
    ],
    baseURL: ({ siteOrigin }, runTest) => runTest(siteOrigin),
    context: async ({ context, siteOrigin }, runTest) => {
        const expectedError = `Failed to load resource: the server responded with a status of 404 (Not Found) (${siteOrigin}${MISSING_ADDRESS})`;
        const errors = [];
        context.on("weberror", (webError) => errors.push(String(webError.error())));
        context.on("console", (message) => {
            const error = `${message.text()} (${message.location().url})`;
            if (message.type() === "error" && error !== expectedError) {
                errors.push(error);
            }
        });
        await context.route((url) => url.origin !== siteOrigin, answerWithoutOtherSites);

        await runTest(context);

        expect(errors, "errors the browser reported").toEqual([]);
    },
});

export async function openPage(page, address) {
    const response = await page.goto(address);
    await waitForScriptsToTakeOver(page, address);
    return response;
}

export async function expectPicturesToLoadWhileScrolling(page) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    do {
        await expectNoMissingPictures(page, { onlyInView: true });
    } while (await scrollDownOneScreen(page));
    await expectNoMissingPictures(page, { onlyInView: false });
}

export async function showOnlyBlueRareCards(page, press) {
    const cards = findShownCards(page);
    const { blueFilter, rareFilter } = findBlueAndRareFilters(page);
    const totalCardCount = await cards.count();
    await press(blueFilter);
    await expect.poll(() => cards.count()).toBeLessThan(totalCardCount);
    const blueCardCount = await cards.count();
    await press(rareFilter);
    await expect.poll(() => cards.count()).toBeLessThan(blueCardCount);
}

export function findShownCards(page) {
    return page.locator("img.card-image");
}

export function findBlueAndRareFilters(page) {
    return {
        blueFilter: page.getByRole("button", { name: "Blue cards", exact: true }),
        rareFilter: page.getByRole("button", { name: "Rare cards", exact: true }),
    };
}

export function findBlinkArchetype(page) {
    return {
        button: page.getByRole("button", { name: "Blink" }),
        description: page.getByText("Reuse over and over the enter-the-battlefield triggers"),
    };
}

export async function expectSuppliesForTwoPlayers(page) {
    await expect(page.getByAltText("Food", { exact: true })).toHaveCount(2);
    await expect(page.getByAltText("Bandage", { exact: true })).toHaveCount(4);
}

function answerWithoutOtherSites(route) {
    switch (route.request().resourceType()) {
        case "image":
            return route.fulfill({ contentType: "image/svg+xml", body: OUTSIDE_PICTURE_STAND_IN });
        case "document":
            return route.fulfill({ contentType: "text/html", body: OUTSIDE_PAGE_STAND_IN });
        default:
            return route.abort();
    }
}

// Without this wait, a click on a button can come before the button does anything.
async function waitForScriptsToTakeOver(page, address) {
    try {
        await page.waitForFunction(
            () => Object.keys(document.querySelector("main")).some((key) => key.startsWith("__reactProps")),
            undefined,
            { timeout: SCRIPTS_TIMEOUT_MS },
        );
    } catch (error) {
        throw new Error(
            `React didn't take over ${address}, or it renamed "__reactProps", its own undocumented key that this wait looks for`,
            { cause: error },
        );
    }
}

function scrollDownOneScreen(page) {
    return page.evaluate(() => {
        const startPx = window.scrollY;
        window.scrollBy({ top: window.innerHeight, behavior: "instant" });
        return window.scrollY > startPx;
    });
}

async function expectNoMissingPictures(page, { onlyInView }) {
    await expect
        .poll(() => page.evaluate(findMissingPictures, { onlyInView }), {
            message: "pictures that haven't loaded",
            intervals: [20, 50, 100],
        })
        .toEqual([]);
}

function findMissingPictures({ onlyInView }) {
    return [...document.images]
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .filter((image) => !onlyInView || isInView(image))
        .map((image) => `${image.alt || image.className}: ${image.currentSrc || "not asked for yet"}`);

    function isInView(image) {
        const { top, bottom } = image.getBoundingClientRect();
        return bottom > 0 && top < window.innerHeight;
    }
}
