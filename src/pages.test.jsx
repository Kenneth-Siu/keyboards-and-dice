import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMMON_RARITY, MYTHIC_RARITY, RARE_RARITY, UNCOMMON_RARITY } from "./config.js";
import stcCardList from "./shared/cardList.js";
import cardList from "./shared/darkhamCardList.js";
import { NOT_FOUND_TITLE, PAGE_TITLES } from "./expectedPageTitles.js";
import routes from "./routes.js";

const pageModules = import.meta.glob("./frontend/pages/**/*.jsx", { eager: true });

const MAIN_MENU = ["Keyboards & Dice", "Space the Convergence", "Worlds of Android", "Darkham Horror", "About"];
const FIRST_KARN_QUOTE = "“Every act of destruction has a repercussion.”";
const LAST_KARN_QUOTE = "“Until you have lived as a statue, do not talk to me of pigeons.”";
const ALMOST_ONE = 0.999999;
const COPIES_TO_PRINT_BY_RARITY = { [MYTHIC_RARITY]: 1, [RARE_RARITY]: 1, [UNCOMMON_RARITY]: 2, [COMMON_RARITY]: 4 };

describe("pages", () => {
    beforeEach(() => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.stubGlobal(
            "IntersectionObserver",
            class {
                observe() {}
                disconnect() {}
            },
        );
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it.each(Object.entries(PAGE_TITLES))("shows the page at %s without errors", async (address, title) => {
        renderAddress(address);

        await waitFor(() => expect(document.title).toBe(title));
        expect(screen.getByRole("main").childElementCount).toBeGreaterThan(0);
        expect(console.error).not.toHaveBeenCalled();
    });

    it.each(["/nope", "/stc/nope", "/about/nope"])(
        "shows the same Page Not Found page at %s, with nothing highlighted and no project menu",
        async (address) => {
            renderAddress(address);

            await waitFor(() => expect(document.title).toBe(NOT_FOUND_TITLE));
            expect(screen.getAllByRole("navigation")).toHaveLength(1);
            expect(findHighlightedLinks()).toEqual([]);
            expect(console.error).not.toHaveBeenCalled();
        },
    );

    it.each([
        ["/", []],
        ["/about", ["About"]],
        ["/about/", ["About"]],
        ["/stc/faq", ["Space the Convergence"]],
        ["/twoa", ["Worlds of Android"]],
        ["/darkham/downloads", ["Darkham Horror"]],
    ])("highlights the section %s is in", (address, highlightedLinks) => {
        renderAddress(address);

        expect(findHighlightedLinks()).toEqual(highlightedLinks);
    });

    it.each([
        ["/", [MAIN_MENU]],
        ["/about", [MAIN_MENU]],
        ["/stc/faq", [MAIN_MENU, ["Card Image Gallery", "Rules FAQ", "Downloads"]]],
        ["/twoa/investigators", [MAIN_MENU, ["Downloads", "Investigators"]]],
        ["/darkham/player-cards", [MAIN_MENU, ["Downloads", "Player Cards"]]],
        ["/stc/print-and-play", []],
        ["/darkham/print-and-play-player", []],
        ["/darkham/print-and-play-scenario", []],
    ])("shows the main menu and the project's own menu at %s, or none on a print page", (address, menus) => {
        renderAddress(address);

        expect(findMenus()).toEqual(menus);
    });

    it.each([
        ["first", 0, FIRST_KARN_QUOTE],
        ["last", ALMOST_ONE, LAST_KARN_QUOTE],
    ])("shows a random Karn quote on /stc, from the %s in the list", async (_position, randomNumber, quote) => {
        vi.spyOn(Math, "random").mockReturnValue(randomNumber);

        renderAddress("/stc");

        expect(await screen.findByText(quote)).toBeTruthy();
    });

    it("turns the built /stc page into one with a Karn quote without errors", async () => {
        const random = vi.spyOn(Math, "random").mockReturnValue(0);
        const builtHtml = renderToString(createPage("/stc"));
        random.mockReturnValue(ALMOST_ONE);

        const onRecoverableError = hydrateAddress("/stc", builtHtml);

        expect(await screen.findByText(LAST_KARN_QUOTE)).toBeTruthy();
        expect(onRecoverableError).not.toHaveBeenCalled();
    });

    it("prints every copy of every Space the Convergence card from its original file, without waiting for scrolling", () => {
        const filesToPrint = stcCardList.flatMap((card) =>
            Array(COPIES_TO_PRINT_BY_RARITY[card.rarity]).fill(`/data/cardImages/${card.imageName}`),
        );

        renderAddress("/stc/print-and-play");

        const imageFiles = [...document.images].map((image) => decodeURI(image.getAttribute("src") ?? ""));
        expect(imageFiles.sort()).toEqual(filesToPrint.sort());
    });

    it.each(["/stc/card-image-gallery", "/stc/rankings"])(
        "loads the first cards at %s straight away, and the last only once the visitor scrolls near it",
        (address) => {
            const { container } = renderAddress(address);

            const cardImages = [...container.querySelectorAll("img.card-image")];
            expect(cardImages.at(0).hasAttribute("src")).toBe(true);
            expect(cardImages.at(-1).hasAttribute("src")).toBe(false);
        },
    );

    it("turns the built scenario print page for four players into the page for two without errors", async () => {
        const builtHtml = renderToString(createPage("/darkham/print-and-play-scenario"));

        const onRecoverableError = hydrateAddress("/darkham/print-and-play-scenario?players=2", builtHtml);

        await expectSupplyCardsFor(2);
        expect(onRecoverableError).not.toHaveBeenCalled();
    });

    it.each([
        ["", 4],
        ["?players=", 4],
        ["?players=1", 1],
        ["?players=2", 2],
        ["?players=3", 3],
        ["?players=4", 4],
    ])("prints the supply cards for the number of players in the address: '%s'", async (search, numberOfPlayers) => {
        renderAddress(`/darkham/print-and-play-scenario${search}`);

        await expectSupplyCardsFor(numberOfPlayers);
    });

    it.fails.each(["abc", "-1", "1.5", "0", "5"])(
        "prints the supply cards for four players when the address says %s",
        async (numberOfPlayers) => {
            renderAddress(`/darkham/print-and-play-scenario?players=${numberOfPlayers}`);

            await expectSupplyCardsFor(4);
        },
    );
});

function renderAddress(address) {
    return render(createPage(address));
}

function hydrateAddress(address, builtHtml) {
    const container = document.createElement("div");
    container.innerHTML = builtHtml;
    document.body.append(container);
    const onRecoverableError = vi.fn();
    render(createPage(address), { container, hydrate: true, onRecoverableError });
    return onRecoverableError;
}

function createPage(address) {
    const router = createMemoryRouter(routes.map(toRouteObject), { initialEntries: [address] });
    return <RouterProvider router={router} />;
}

function toRouteObject({ file, path, index, children }) {
    const { default: Component } = pageModules[`./${file}`];
    return index ? { path, index, Component } : { path, Component, children: children?.map(toRouteObject) };
}

function findMenus() {
    return screen.queryAllByRole("navigation").map((menu) =>
        within(menu)
            .getAllByRole("link")
            .map((link) => link.textContent.trim()),
    );
}

function findHighlightedLinks() {
    const [mainMenu] = screen.getAllByRole("navigation");
    return within(mainMenu)
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current") === "page")
        .map((link) => link.textContent);
}

async function expectSupplyCardsFor(numberOfPlayers) {
    const [, bandageImage, foodImage] = cardList.cardImages.slice(cardList.dungeonSupplies.startIndex);
    await waitFor(() => expect(countImages(foodImage)).toBe(numberOfPlayers));
    expect(countImages(bandageImage)).toBe(numberOfPlayers * 2);
}

function countImages(src) {
    return [...document.images].filter((image) => image.getAttribute("src") === src).length;
}
