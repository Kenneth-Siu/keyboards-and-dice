import { describe, expect, it } from "vitest";
import { COMMON_RARITY, MYTHIC_RARITY, RARE_RARITY, UNCOMMON_RARITY } from "../../config.js";
import { filterCards } from "./CardFilters.jsx";

const CARDS = [
    { name: "white common", color: "W", rarity: COMMON_RARITY },
    { name: "blue uncommon", color: "U", rarity: UNCOMMON_RARITY },
    { name: "black rare", color: "B", rarity: RARE_RARITY },
    { name: "red mythic", color: "R", rarity: MYTHIC_RARITY },
    { name: "green common", color: "G", rarity: COMMON_RARITY },
    { name: "white-blue uncommon", color: "WU", rarity: UNCOMMON_RARITY },
    { name: "colorless rare", color: "", rarity: RARE_RARITY },
];

describe("filterCards", () => {
    it.each([
        [[], CARDS.map((card) => card.name)],
        [["White cards"], ["white common", "white-blue uncommon"]],
        [["Blue cards"], ["blue uncommon", "white-blue uncommon"]],
        [["Black cards"], ["black rare"]],
        [["Red cards"], ["red mythic"]],
        [["Green cards"], ["green common"]],
        [["Multicolor cards"], ["white-blue uncommon"]],
        [["Colorless cards"], ["colorless rare"]],
        [["Common cards"], ["white common", "green common"]],
        [["Uncommon cards"], ["blue uncommon", "white-blue uncommon"]],
        [["Rare cards"], ["black rare", "colorless rare"]],
        [["Mythic cards"], ["red mythic"]],
        [
            ["Black cards", "Red cards"],
            ["black rare", "red mythic"],
        ],
    ])("with %j on, keeps %j", (filtersOn, keptCards) => {
        expect(filterCards(CARDS, filtersOn).map((card) => card.name)).toEqual(keptCards);
    });
});
