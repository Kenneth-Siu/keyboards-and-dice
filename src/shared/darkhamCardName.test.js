import { describe, expect, it } from "vitest";
import { getDarkhamCardName } from "./darkhamCardName.js";
import cardList from "./darkhamCardList.js";

describe("getDarkhamCardName", () => {
    it.each([
        ["01x Holy-Water-Front-Face.jpg", "Holy Water"],
        ["01x Abbey-Back-Face.jpg", "Abbey (back)"],
        ["Courtesan-Front-Face - Copy (2).jpg", "Courtesan"],
        ["01x Service-Corridor-Front-Face (2) - Copy.jpg", "Service Corridor (back)"],
        ["01x Service-Corridor-Front-Face - Copy (1).jpg", "Service Corridor (back)"],
        ["01x Service-Corridor-Front-Face - Copy (2).jpg", "Service Corridor"],
        ["01x Abattoir-Front-Face (2).jpg", "Abattoir (back)"],
        ["01x Orb-Reliquary2.jpg", "Orb Reliquary (back)"],
        ["01x Orb-Reliquary3.jpg", "Orb Reliquary"],
        ["01x Cerebral-Forest1-Back-Face1.jpg", "Cerebral Forest (back)"],
        ["01x Partner-In-Crime-3-Front-Face.jpg", "Partner In Crime, level 3"],
        ["01x Devil-Collector-Front-Face.jpg", '"Devil" Collector'],
        ["01x Brigand-12-Pounder-Front-Face.jpg", "Brigand 12-Pounder"],
        ["01x The-Formless-Flesh-the-back-Front-Face.jpg", "The Formless Flesh, The Back"],
        ["01x Narrow-Steps-q-Front-Face.jpg", "Narrow Steps"],
        ["01x Victorine-&-Bernard-captured-by-brigands-Front-Face.jpg", "Victorine & Bernard, Captured by Brigands"],
        ["token Abdul-Alhazred1-Front-Face.jpg", "Abdul Alhazred token"],
        ["token Beast-Within-Back-Face.jpg", "Beast Within token (back)"],
        ["token Sarmentus-token.jpg", "Sarmentus token"],
        ["token Sarmentus-token-back.jpg", "Sarmentus token (back)"],
        ["1TheShadowEnemy.jpg", "The Shadow"],
        ["1TheShadowText.jpg", "The Shadow (back)"],
    ])("reads the card's name from %s", (fileName, name) => {
        expect(getDarkhamCardName(`https://example.com/Some-Folder/${fileName}`)).toBe(name);
    });

    it("leaves no trace of the file name in any card on the print pages", () => {
        const names = new Set(cardList.cardImages.map(getDarkhamCardName));

        const suspiciousNames = [...names].filter((name) => /Face|Copy|jpg|\dx|-| [a-z]$|\d$/.test(name));
        expect(suspiciousNames.sort()).toEqual([
            "Brigand 12-Pounder",
            "Partner In Crime, level 3",
            "Rubble-Filled Corridor",
            "Rubble-Filled Corridor (back)",
            "Self-Doubt",
        ]);
    });

    it.each(Object.keys(cardList).filter((groupName) => /Double$|Shadows$|Tokens$/.test(groupName)))(
        "finds a back for every front in %s",
        (groupName) => {
            const { startIndex, endIndex } = cardList[groupName];
            const names = cardList.cardImages.slice(startIndex, endIndex).map(getDarkhamCardName);

            const backs = names.filter((name) => name.endsWith(" (back)"));
            const fronts = names.filter((name) => !name.endsWith(" (back)"));
            expect(backs.sort()).toEqual(fronts.map((name) => `${name} (back)`).sort());
        },
    );
});
