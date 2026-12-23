import { ARKHAM_CARD_NAMES } from "./arkhamCardNames.js";

const NAMES_THE_FILE_DOES_NOT_SPELL_OUT = {
    "Brigand-12-Pounder": "Brigand 12-Pounder",
    "Cut-off-the-head...": '"Cut off the head..."',
    "Deal-with-Devils": ARKHAM_CARD_NAMES.dealWithDevils,
    "Devil-Collector": ARKHAM_CARD_NAMES.devilCollector,
    "Partner-In-Crime-3": ARKHAM_CARD_NAMES.partnerInCrimeLevel3,
    "Rubble-Filled-Corridor": "Rubble-Filled Corridor",
    "Self-Doubt": "Self-Doubt",
    TheShadowEnemy: "The Shadow",
    TheShadowText: "The Shadow",
};

const BACKS_THE_FILE_DOES_NOT_MARK = [
    "Archways1",
    "Crown-Pedestal0",
    "Crown-Pedestal2",
    "Orb-Reliquary0",
    "Orb-Reliquary2",
    "Service-Corridor0",
    "Service-Corridor2",
    "Service-Corridor-Front-Face - Copy (1)",
    "Service-Corridor-Front-Face - Copy (4)",
    "TheShadowText",
];

export function getDarkhamCardName(imageAddress) {
    const fileName = imageAddress.split("/").at(-1).replace(".jpg", "");
    const cardFileName = fileName.replace(/^(?:token |\d+x |\d)/, "");
    const token = fileName.startsWith("token ") ? " token" : "";
    const back = isBack(cardFileName) ? " (back)" : "";
    return `${readPrintedName(cardFileName)}${token}${back}`;
}

// A number straight after Front-Face marks a location's unrevealed side. A number after Copy only counts copies.
function isBack(cardFileName) {
    return (
        /-Back-Face|-token-back|-Front-Face \(\d\)/.test(cardFileName) ||
        BACKS_THE_FILE_DOES_NOT_MARK.includes(cardFileName)
    );
}

function readPrintedName(cardFileName) {
    const hyphenatedName = removeVariantMark(removeSideAndCopyNumber(cardFileName));
    return NAMES_THE_FILE_DOES_NOT_SPELL_OUT[hyphenatedName] ?? separateSubtitle(hyphenatedName.replaceAll("-", " "));
}

function removeSideAndCopyNumber(cardFileName) {
    return cardFileName.replace(/(?:-Front-Face|-Back-Face|-token).*$/, "");
}

function removeVariantMark(hyphenatedName) {
    return hyphenatedName.replace(/(?<!-)\d$|-[a-z]$/, "");
}

function separateSubtitle(name) {
    return name.replace(/ ([a-z][^A-Z]*)$/, (_match, subtitle) => `, ${capitalizeTitle(subtitle)}`);
}

function capitalizeTitle(title) {
    return title.replace(/\b(?!(?:a|by|for|of)\b)[a-z]/g, (letter) => letter.toUpperCase());
}
