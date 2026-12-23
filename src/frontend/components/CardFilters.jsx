import {
    BLACK_COLOR,
    BLUE_COLOR,
    COMMON_RARITY,
    GREEN_COLOR,
    MYTHIC_RARITY,
    RARE_RARITY,
    RED_COLOR,
    UNCOMMON_RARITY,
    WHITE_COLOR,
} from "../../config.js";
import filterBackground from "../../../data/filterBackground.jpg?backdrop";
import WhiteManaSymbol from "../../../data/whiteManaSymbol.svg";
import BlueManaSymbol from "../../../data/blueManaSymbol.svg";
import BlackManaSymbol from "../../../data/blackManaSymbol.svg";
import RedManaSymbol from "../../../data/redManaSymbol.svg";
import GreenManaSymbol from "../../../data/greenManaSymbol.svg";
import GoldManaSymbol from "../../../data/goldManaSymbol.svg";
import ColorlessManaSymbol from "../../../data/colorlessManaSymbol.svg";
import CommonSetSymbol from "../../../data/commonSetSymbol.svg";
import UncommonSetSymbol from "../../../data/uncommonSetSymbol.svg";
import RareSetSymbol from "../../../data/rareSetSymbol.svg";
import MythicSetSymbol from "../../../data/mythicSetSymbol.svg";
import ResponsiveImage from "./ResponsiveImage.jsx";

const COLOR_FILTERS = [
    { name: "White cards", Symbol: WhiteManaSymbol, matches: (card) => card.color.includes(WHITE_COLOR) },
    { name: "Blue cards", Symbol: BlueManaSymbol, matches: (card) => card.color.includes(BLUE_COLOR) },
    { name: "Black cards", Symbol: BlackManaSymbol, matches: (card) => card.color.includes(BLACK_COLOR) },
    { name: "Red cards", Symbol: RedManaSymbol, matches: (card) => card.color.includes(RED_COLOR) },
    { name: "Green cards", Symbol: GreenManaSymbol, matches: (card) => card.color.includes(GREEN_COLOR) },
    { name: "Multicolor cards", Symbol: GoldManaSymbol, matches: (card) => card.color.length > 1 },
    { name: "Colorless cards", Symbol: ColorlessManaSymbol, matches: (card) => card.color.length === 0 },
];
const RARITY_FILTERS = [
    { name: "Common cards", Symbol: CommonSetSymbol, matches: (card) => card.rarity === COMMON_RARITY },
    { name: "Uncommon cards", Symbol: UncommonSetSymbol, matches: (card) => card.rarity === UNCOMMON_RARITY },
    { name: "Rare cards", Symbol: RareSetSymbol, matches: (card) => card.rarity === RARE_RARITY },
    { name: "Mythic cards", Symbol: MythicSetSymbol, matches: (card) => card.rarity === MYTHIC_RARITY },
];

export default function CardFilters({ filtersOn, onChange }) {
    function toggleFilter(name) {
        onChange(filtersOn.includes(name) ? filtersOn.filter((filterOn) => filterOn !== name) : [...filtersOn, name]);
    }

    function getButton({ name, Symbol }) {
        const isOn = filtersOn.includes(name);
        return (
            <button
                key={name}
                onClick={() => toggleFilter(name)}
                className={isOn ? "selected" : ""}
                aria-label={name}
                aria-pressed={isOn}
            >
                <Symbol />
            </button>
        );
    }

    return (
        <div className="filter-pane">
            <ResponsiveImage image={filterBackground} alt="" className="background-image" />
            <div className="color-filters">{COLOR_FILTERS.map(getButton)}</div>
            <div className="rarity-filters">{RARITY_FILTERS.map(getButton)}</div>
        </div>
    );
}

export function filterCards(cards, filtersOn) {
    return keepMatches(keepMatches(cards, COLOR_FILTERS, filtersOn), RARITY_FILTERS, filtersOn);
}

function keepMatches(cards, filters, filtersOn) {
    const activeFilters = filters.filter(({ name }) => filtersOn.includes(name));
    if (activeFilters.length === 0) {
        return cards;
    }
    return cards.filter((card) => activeFilters.some(({ matches }) => matches(card)));
}
