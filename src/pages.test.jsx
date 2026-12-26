import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BLUE_COLOR, COMMON_RARITY, MYTHIC_RARITY, RARE_RARITY, UNCOMMON_RARITY } from "./config.js";
import stcCardList from "./shared/cardList.js";
import cardList from "./shared/darkhamCardList.js";
import { EXPECTED_PAGES, NOT_FOUND_TITLE } from "./expectedPages.js";
import routes from "./routes.js";

const pageModules = import.meta.glob("./frontend/pages/**/*.jsx", { eager: true });

const MAIN_MENU = {
    name: "Main",
    links: ["Keyboards & Dice", "Space the Convergence", "Worlds of Android", "Darkham Horror", "About"],
};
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

    it.each(Object.entries(EXPECTED_PAGES))("shows the page at %s without errors", async (address, { title }) => {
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
        ["/stc/faq", ["Space the Convergence", "Rules FAQ"]],
        ["/twoa", ["Worlds of Android"]],
        ["/darkham/downloads", ["Darkham Horror", "Downloads"]],
    ])("highlights the section and the project page %s is", (address, highlightedLinks) => {
        renderAddress(address);

        expect(findHighlightedLinks()).toEqual(highlightedLinks);
    });

    it.each([
        ["/", [MAIN_MENU]],
        ["/about", [MAIN_MENU]],
        [
            "/stc/faq",
            [MAIN_MENU, { name: "Space the Convergence", links: ["Card Image Gallery", "Rules FAQ", "Downloads"] }],
        ],
        ["/twoa/investigators", [MAIN_MENU, { name: "The Worlds of Android", links: ["Downloads", "Investigators"] }]],
        ["/darkham/player-cards", [MAIN_MENU, { name: "Darkham Horror", links: ["Downloads", "Player Cards"] }]],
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

    it("prints every copy of every Space the Convergence card, named and from its original file, without waiting for scrolling", () => {
        const cardsToPrint = stcCardList.flatMap((card) =>
            Array(COPIES_TO_PRINT_BY_RARITY[card.rarity]).fill(`${card.name}: /data/cardImages/${card.imageName}`),
        );

        renderAddress("/stc/print-and-play");

        const printedCards = [...document.images].map(
            (image) => `${image.alt}: ${decodeURI(image.getAttribute("src") ?? "")}`,
        );
        expect(printedCards.sort()).toEqual(cardsToPrint.sort());
    });

    it.each([
        ["/darkham/print-and-play-player", "token Sarmentus-token-back.jpg", "Sarmentus token (back)"],
        ["/darkham/print-and-play-player", "01x Deal-with-Devils-Front-Face.jpg", 'Deal with "Devils"'],
        ["/darkham/print-and-play-scenario", "01x Food-Front-Face.jpg", "Food"],
    ])("names the card at %s printed from %s", (address, fileName, name) => {
        renderAddress(address);

        const image = [...document.images].find(({ src }) => decodeURI(src).endsWith(`/${fileName}`));
        expect(image.alt).toBe(name);
    });

    it("calls each Darkham Horror player card the same on the gallery and the print page", () => {
        const { container: gallery } = renderAddress("/darkham/player-cards");
        const { container: printPage } = renderAddress("/darkham/print-and-play-player");

        expect(findNames(gallery, "img.card-image")).toEqual(findNames(printPage, "img:not(.investigator-token)"));
    });

    it.each([
        ["/", 'section:has(h2 a[href="/darkham"]) .canvas img'],
        ["/darkham", ".canvas.encounters img, .canvas.player-cards img"],
    ])("calls each Darkham Horror card at %s the same as on the print pages", (address, cardSelector) => {
        const printedNames = ["/darkham/print-and-play-player", "/darkham/print-and-play-scenario"].flatMap(
            (printAddress) => findNames(renderAddress(printAddress).container, "img"),
        );

        const names = findNames(renderAddress(address).container, cardSelector);

        expect(names).not.toEqual([]);
        expect(names.filter((name) => !printedNames.includes(name))).toEqual([]);
    });

    it("calls each Arkham Horror card the same on every page that shows it", () => {
        letEveryImageLoad();

        const cardImages = ["/", "/twoa", "/twoa/investigators", "/darkham", "/darkham/player-cards"].flatMap(
            (address) => [...renderAddress(address).container.querySelectorAll("img.card-image, .canvas img")],
        );

        const imagesByFile = Map.groupBy(cardImages, (image) => image.getAttribute("src"));
        const namesOfRepeatedCards = [...imagesByFile.values()]
            .filter((images) => images.length > 1)
            .map((images) => images.map((image) => image.alt));
        expect(namesOfRepeatedCards).not.toEqual([]);
        expect(namesOfRepeatedCards.filter((names) => new Set(names).size > 1)).toEqual([]);
    });

    it.each(["/", "/stc", "/stc/faq"])("gives every Space the Convergence card at %s its own name", (address) => {
        const cardNamesByFile = new Map(stcCardList.map((card) => [card.image.src, card.name]));
        letEveryImageLoad();

        const { container } = renderAddress(address);

        const cardImages = [...container.querySelectorAll("img")].filter((image) =>
            cardNamesByFile.has(image.getAttribute("src")),
        );
        expect(cardImages).not.toEqual([]);
        expect(cardImages.map((image) => image.alt)).toEqual(
            cardImages.map((image) => cardNamesByFile.get(image.getAttribute("src"))),
        );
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

    it.each(["/stc/card-image-gallery", "/stc/rankings"])("shows every card at %s before a filter is on", (address) => {
        const { container } = renderAddress(address);

        const shownCards = [...container.querySelectorAll("img.card-image")].map((image) => image.alt);
        expect(shownCards.sort()).toEqual(stcCardList.map((card) => card.name).sort());
    });

    it.each(["/stc/card-image-gallery", "/stc/rankings"])(
        "filters the cards at %s with buttons that say what they filter and whether they're on",
        (address) => {
            const { container } = renderAddress(address);
            const filterButtons = screen.getAllByRole("button");
            const blueFilterButton = screen.getByRole("button", { name: "Blue cards", pressed: false });

            fireEvent.click(blueFilterButton);
            fireEvent.click(screen.getByRole("button", { name: "Mythic cards" }));

            const shownCards = [...container.querySelectorAll("img.card-image")].map((image) => image.alt);
            const blueMythics = stcCardList.filter(
                (card) => card.color.includes(BLUE_COLOR) && card.rarity === MYTHIC_RARITY,
            );
            expect(shownCards.sort()).toEqual(blueMythics.map((card) => card.name).sort());
            expect(
                filterButtons.filter((button) => button.getAttribute("aria-pressed") === "true").map(readLabel),
            ).toEqual(["Blue cards", "Mythic cards"]);
        },
    );

    it.each(["/stc/card-image-gallery", "/stc/rankings"])(
        "shows every card at %s again once its filters are off",
        (address) => {
            const { container } = renderAddress(address);
            const blueFilterButton = screen.getByRole("button", { name: "Blue cards" });
            const rareFilterButton = screen.getByRole("button", { name: "Rare cards" });
            fireEvent.click(blueFilterButton);
            fireEvent.click(rareFilterButton);

            fireEvent.click(blueFilterButton);
            fireEvent.click(rareFilterButton);

            const shownCards = [...container.querySelectorAll("img.card-image")].map((image) => image.alt);
            expect(shownCards.sort()).toEqual(stcCardList.map((card) => card.name).sort());
        },
    );

    it.each([
        ["Blink", ["White", "Blue"]],
        ["Artifact Sacrifice", ["Black", "Red"]],
        ["Flash", ["Green", "Blue"]],
    ])("names the colors of the %s archetype on /stc/archetypes", (archetype, colors) => {
        renderAddress("/stc/archetypes");

        const row = screen.getByRole("heading", { name: archetype }).closest("tr");
        expect(within(row).getAllByRole("img").map(readLabel)).toEqual(colors);
    });

    it("says whether an archetype's description on /stc/archetypes is open", () => {
        renderAddress("/stc/archetypes");
        const blinkButton = screen.getByRole("button", { name: /Blink/, expanded: false });

        fireEvent.click(blinkButton);

        expect(blinkButton.getAttribute("aria-expanded")).toBe("true");
    });

    it("turns the built scenario print page for four players into the page for two without errors", async () => {
        const builtHtml = renderToString(createPage("/darkham/print-and-play-scenario"));

        const onRecoverableError = hydrateAddress("/darkham/print-and-play-scenario?players=2", builtHtml);

        await expectSupplyCardsFor(2);
        expect(onRecoverableError).not.toHaveBeenCalled();
    });

    it.each([
        ["?players=3", 3],
        ["?players=5", 4],
    ])("prints the supply cards at '%s' for %i players", async (search, numberOfPlayers) => {
        renderAddress(`/darkham/print-and-play-scenario${search}`);

        await expectSupplyCardsFor(numberOfPlayers);
    });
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

function letEveryImageLoad() {
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(onChange) {
                this.onChange = onChange;
            }
            observe() {
                this.onChange([{ isIntersecting: true }]);
            }
            disconnect() {}
        },
    );
}

function findNames(container, selector) {
    return [...new Set([...container.querySelectorAll(selector)].map((image) => image.alt))].sort();
}

function readLabel(element) {
    return element.getAttribute("aria-label");
}

function findMenus() {
    return screen.queryAllByRole("navigation").map((menu) => ({
        name: readLabel(menu),
        links: within(menu)
            .getAllByRole("link")
            .map((link) => link.textContent.trim()),
    }));
}

function findHighlightedLinks() {
    return screen
        .getAllByRole("navigation")
        .flatMap((menu) => within(menu).getAllByRole("link"))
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
