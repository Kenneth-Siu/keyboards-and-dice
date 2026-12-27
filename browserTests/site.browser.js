import { readFile } from "node:fs/promises";
import { EXPECTED_PAGES, NOT_FOUND_TITLE } from "../src/expectedPages.js";
import {
    expect,
    expectPicturesToLoadWhileScrolling,
    expectSuppliesForTwoPlayers,
    findBlinkArchetype,
    findBlueAndRareFilters,
    findShownCards,
    MISSING_ADDRESS,
    openPage,
    showOnlyBlueRareCards,
    test,
} from "./siteTest.js";

const MENU_LINKS = [
    { menuName: "Main", linkName: "Space the Convergence", address: "/stc" },
    { menuName: "Space the Convergence", linkName: "Card Image Gallery", address: "/stc/card-image-gallery" },
    { menuName: "Space the Convergence", linkName: "Rules FAQ", address: "/stc/faq" },
    { menuName: "Space the Convergence", linkName: "Downloads", address: "/stc/downloads" },
    { menuName: "Main", linkName: "Worlds of Android", address: "/twoa" },
    { menuName: "The Worlds of Android", linkName: "Downloads", address: "/twoa/downloads" },
    { menuName: "The Worlds of Android", linkName: "Investigators", address: "/twoa/investigators" },
    { menuName: "Main", linkName: "Darkham Horror", address: "/darkham" },
    { menuName: "Darkham Horror", linkName: "Downloads", address: "/darkham/downloads" },
    { menuName: "Darkham Horror", linkName: "Player Cards", address: "/darkham/player-cards" },
    { menuName: "Main", linkName: "About", address: "/about" },
    { menuName: "Main", linkName: "Keyboards & Dice", address: "/" },
];
const JOURNEYS_FROM_THE_HOME_PAGE = [
    [
        { linkName: "Space the Convergence", address: "/stc" },
        { linkName: "View the cards", address: "/stc/card-image-gallery" },
    ],
    [
        { linkName: "Space the Convergence", address: "/stc" },
        { linkName: "Find out more", address: "/stc/faq" },
    ],
    [
        { linkName: "Space the Convergence", address: "/stc" },
        { linkName: "Go to downloads", address: "/stc/downloads" },
    ],
    [
        { linkName: "The Worlds of Android", address: "/twoa" },
        { linkName: "View the investigators", address: "/twoa/investigators" },
    ],
    [
        { linkName: "The Worlds of Android", address: "/twoa" },
        { linkName: "Go to download", address: "/twoa/downloads" },
    ],
    [
        { linkName: "Darkham Horror", address: "/darkham" },
        { linkName: "View the player cards", address: "/darkham/player-cards" },
    ],
    [
        { linkName: "Darkham Horror", address: "/darkham" },
        { linkName: "Go to download", address: "/darkham/downloads" },
    ],
    [{ linkName: "About me", address: "/about" }],
];
const PRINT_PAGE_LINKS = [
    { startAddress: "/stc/downloads", linkName: "Click here", printAddress: "/stc/print-and-play" },
    {
        startAddress: "/darkham/downloads",
        linkName: "the investigator cards",
        printAddress: "/darkham/print-and-play-player",
    },
    {
        startAddress: "/darkham/downloads",
        linkName: "campaign cards",
        printAddress: "/darkham/print-and-play-scenario",
    },
];
const OUTSIDE_LINKS = [
    {
        startAddress: "/twoa/downloads",
        linkName: "from here",
        openedAddressPattern: /^https:\/\/steamcommunity\.com\/.*id=3444571431$/,
    },
    { startAddress: "/twoa/downloads", linkName: "part 1", openedAddressPattern: /\/campaign_guide_0\.pdf$/ },
    {
        startAddress: "/twoa/downloads",
        linkName: "with bleed for A4",
        openedAddressPattern: /\/print-and-play-a4-bleed$/,
    },
    { startAddress: "/twoa/downloads", linkName: "with bleed", openedAddressPattern: /\/minis-bleed\.pdf$/ },
    {
        startAddress: "/darkham/downloads",
        linkName: "from here",
        openedAddressPattern: /^https:\/\/steamcommunity\.com\/.*id=2560750339$/,
    },
    { startAddress: "/darkham/downloads", linkName: "campaign guide", openedAddressPattern: /Campaign%20Guide\.pdf$/ },
    {
        startAddress: "/darkham/downloads",
        linkName: "investigator cards",
        openedAddressPattern: /\/DarkhamHorrorPlayerCards\.pdf$/,
    },
    {
        startAddress: "/darkham/downloads",
        linkName: "campaign cards",
        openedAddressPattern: /\/DarkhamHorrorCampaignCards\.pdf$/,
    },
    { startAddress: "/about", linkName: /LinkedIn/, openedAddressPattern: /^https:\/\/www\.linkedin\.com\// },
];
const MAX_TAB_PRESSES = 60;
const WAYS_TO_PRESS = [
    { way: "the mouse", press: (control) => control.click() },
    { way: "the keyboard alone", press: pressWithKeyboard },
];

for (const address of Object.keys(EXPECTED_PAGES)) {
    test(`shows ${address}, and loads every picture on the way to the bottom`, async ({ page }) => {
        await openPage(page, address);

        await expectPage(page, address);
        await expectPicturesToLoadWhileScrolling(page);
    });
}

for (const { way, press } of WAYS_TO_PRESS) {
    test(`opens every page in the menus with ${way}, and goes back`, async ({ page }) => {
        await openPage(page, "/");

        for (const { menuName, linkName, address } of MENU_LINKS) {
            await press(
                page.getByRole("navigation", { name: menuName, exact: true }).getByRole("link", { name: linkName }),
            );
            await expectPage(page, address);
        }

        for (const { address } of MENU_LINKS.slice(0, -1).reverse()) {
            await page.goBack();
            await expectPage(page, address);
        }
    });

    for (const address of ["/stc/card-image-gallery", "/stc/rankings"]) {
        test(`filters the cards at ${address} with ${way}, loads the pictures that are left, and shows every card again`, async ({
            page,
        }) => {
            await openPage(page, address);

            const cards = findShownCards(page);
            const { blueFilter, rareFilter } = findBlueAndRareFilters(page);
            const totalCardCount = await cards.count();

            await showOnlyBlueRareCards(page, press);

            await expect(cards).not.toHaveCount(0);
            await expectPicturesToLoadWhileScrolling(page);

            await press(blueFilter);
            await press(rareFilter);
            await expect(cards).toHaveCount(totalCardCount);
        });
    }

    test(`opens and closes an archetype's description with ${way}`, async ({ page }) => {
        await openPage(page, "/stc/archetypes");
        const { button, description } = findBlinkArchetype(page);
        await expect(description).toBeHidden();

        await press(button);
        await expect(description).toBeVisible();

        await press(button);
        await expect(description).toBeHidden();
    });
}

for (const steps of JOURNEYS_FROM_THE_HOME_PAGE) {
    test(`gets from the home page to ${steps.at(-1).address} with the links on the pages`, async ({ page }) => {
        await openPage(page, "/");

        for (const { linkName, address } of steps) {
            await page.getByRole("main").getByRole("link", { name: linkName }).click();
            await expectPage(page, address);
        }
    });
}

for (const { startAddress, linkName, printAddress } of PRINT_PAGE_LINKS) {
    test(`opens ${printAddress} in a new tab from ${startAddress}`, async ({ page }) => {
        await openPage(page, startAddress);

        const linkOnThisSite = page.getByRole("link", { name: linkName, exact: true }).and(page.locator('[href^="/"]'));

        const printPage = await clickAndWaitForNewTab(page, linkOnThisSite);

        await expectPage(printPage, printAddress);
    });
}

for (const { startAddress, linkName, openedAddressPattern } of OUTSIDE_LINKS) {
    test(`opens another website in a new tab from "${linkName}" at ${startAddress}`, async ({ page }) => {
        await openPage(page, startAddress);

        const linkToAnotherSite = page
            .getByRole("link", { name: linkName, exact: true })
            .and(page.locator('[href^="https://"]'));

        const otherSitePage = await clickAndWaitForNewTab(page, linkToAnotherSite);

        await expect(otherSitePage).toHaveURL(openedAddressPattern);
    });
}

test("saves the file of cards for Cockatrice from the downloads page", async ({ page }) => {
    await openPage(page, "/stc/downloads");
    const downloadPromise = page.waitForEvent("download");

    await page.getByRole("link", { name: "this link" }).click({ modifiers: ["Alt"] });

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("spaceTheConvergence.xml");
    expect(await readFile(await download.path(), "utf8")).toContain("<name>Karn the Penitent</name>");
});

test("starts a new page at the top when a visitor follows a link from further down", async ({ page }) => {
    await openPage(page, "/");
    const linkFurtherDown = page.getByRole("main").getByRole("link", { name: "Darkham Horror" });
    await linkFurtherDown.scrollIntoViewIfNeeded();
    expect(await readScrollPositionPx(page)).toBeGreaterThan(0);

    await linkFurtherDown.click();

    await expectPage(page, "/darkham");
    await expect.poll(() => readScrollPositionPx(page)).toBe(0);
});

test("shows two players' supply cards when the address asks for two players", async ({ page }) => {
    await openPage(page, "/darkham/print-and-play-scenario?players=2");

    await expectSuppliesForTwoPlayers(page);
});

test("shows the Page Not Found page at an address that doesn't exist, with a way back to the home page", async ({
    page,
}) => {
    const response = await openPage(page, MISSING_ADDRESS);

    expect(response.status()).toBe(404);
    await expect(page).toHaveTitle(NOT_FOUND_TITLE);
    await expect(page.getByRole("heading", { name: "Whoops! There's nothing here..." })).toBeVisible();
    await expectPicturesToLoadWhileScrolling(page);

    await page.getByRole("link", { name: "Back to safety" }).click();

    await expectPage(page, "/");
});

async function expectPage(page, address) {
    const { title, elementInMain } = EXPECTED_PAGES[address];
    await expect(page).toHaveTitle(title);
    await expect(
        page.getByRole("main").getByRole(elementInMain.role, { name: elementInMain.name }).first(),
    ).toBeVisible();
}

async function pressWithKeyboard(control) {
    for (let tabPresses = 0; tabPresses < MAX_TAB_PRESSES; tabPresses++) {
        if (await control.evaluate((element) => element === document.activeElement)) {
            await control.press("Enter");
            return;
        }
        await control.page().keyboard.press("Tab");
    }
    throw new Error(`Pressed Tab ${MAX_TAB_PRESSES} times without reaching ${control}`);
}

async function clickAndWaitForNewTab(page, link) {
    const newTabPromise = page.context().waitForEvent("page");
    await link.click();
    return newTabPromise;
}

function readScrollPositionPx(page) {
    return page.evaluate(() => window.scrollY);
}
