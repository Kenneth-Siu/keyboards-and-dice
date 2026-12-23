import { useState } from "react";
import { BLACK_COLOR, BLUE_COLOR, GREEN_COLOR, RED_COLOR, WHITE_COLOR } from "../../../../config.js";
import WhiteManaSymbol from "../../../../../data/whiteManaSymbol.svg";
import BlueManaSymbol from "../../../../../data/blueManaSymbol.svg";
import BlackManaSymbol from "../../../../../data/blackManaSymbol.svg";
import RedManaSymbol from "../../../../../data/redManaSymbol.svg";
import GreenManaSymbol from "../../../../../data/greenManaSymbol.svg";
import stcMainSplash from "../../../../../data/stcMainSplash.jpg?backdrop";
import "./Archetypes.scss";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/stcMainSplash.jpg?preview";

const MANA_SYMBOLS = {
    [WHITE_COLOR]: { name: "White", Symbol: WhiteManaSymbol },
    [BLUE_COLOR]: { name: "Blue", Symbol: BlueManaSymbol },
    [BLACK_COLOR]: { name: "Black", Symbol: BlackManaSymbol },
    [RED_COLOR]: { name: "Red", Symbol: RedManaSymbol },
    [GREEN_COLOR]: { name: "Green", Symbol: GreenManaSymbol },
};

export default function Archetypes() {
    const [wuExpanded, setWuExpanded] = useState(false);
    const [ubExpanded, setUbExpanded] = useState(false);
    const [brExpanded, setBrExpanded] = useState(false);
    const [rgExpanded, setRgExpanded] = useState(false);
    const [gwExpanded, setGwExpanded] = useState(false);
    const [wbExpanded, setWbExpanded] = useState(false);
    const [urExpanded, setUrExpanded] = useState(false);
    const [bgExpanded, setBgExpanded] = useState(false);
    const [rwExpanded, setRwExpanded] = useState(false);
    const [guExpanded, setGuExpanded] = useState(false);

    const archetypes = [
        {
            colors: [WHITE_COLOR, BLUE_COLOR],
            expanded: wuExpanded,
            setExpanded: setWuExpanded,
            name: "Blink",
            role: "Control",
            description:
                "Reuse over and over the enter-the-battlefield triggers of your creatures for tempo or card advantage, whichever you need at the moment.",
        },
        {
            colors: [BLUE_COLOR, BLACK_COLOR],
            expanded: ubExpanded,
            setExpanded: setUbExpanded,
            name: "Infiltrate",
            role: "Tempo/Control",
            description:
                "Keep the opponent off-balance while your assassins and saboteurs slowly accrue value chipping away at the opponent's life total.",
        },
        {
            colors: [BLACK_COLOR, RED_COLOR],
            expanded: brExpanded,
            setExpanded: setBrExpanded,
            name: "Artifact Sacrifice",
            role: "Aggro/Control",
            description:
                "Get a head start early, then use your pressure and sacrifice effects to control the board and deal the final few points of damage.",
        },
        {
            colors: [RED_COLOR, GREEN_COLOR],
            expanded: rgExpanded,
            setExpanded: setRgExpanded,
            name: "Combat Tricks",
            role: "Aggro/Combo",
            description:
                "Put together creatures that benefit from attacking and nomads who benefit from being targeted to run over your opponent with surprising bursts of damage.",
        },
        {
            colors: [GREEN_COLOR, WHITE_COLOR],
            expanded: gwExpanded,
            setExpanded: setGwExpanded,
            name: "Tokens",
            role: "Midrange/Combo",
            description: "Swarm the opponent with little creatures that team up to achieve great things.",
        },
        {
            colors: [WHITE_COLOR, BLACK_COLOR],
            expanded: wbExpanded,
            setExpanded: setWbExpanded,
            name: "Lifegain Aristocrats",
            role: "Midrange/Control",
            description: "White gains life, black spends life. White makes creatures, black sacrifices creatures.",
        },
        {
            colors: [BLUE_COLOR, RED_COLOR],
            expanded: urExpanded,
            setExpanded: setUrExpanded,
            name: "Artifact Teleport",
            role: "Midrange",
            description:
                "The colors that love artifacts and teleport the most, they come together to make efficient threats and consistent value.",
        },
        {
            colors: [BLACK_COLOR, GREEN_COLOR],
            expanded: bgExpanded,
            setExpanded: setBgExpanded,
            name: "Creature Sacrifice",
            role: "Midrange",
            description: "A creature value deck. Reconstitute and tokens make for plentiful sacrificial fodder.",
        },
        {
            colors: [RED_COLOR, WHITE_COLOR],
            expanded: rwExpanded,
            setExpanded: setRwExpanded,
            name: "Equipment",
            role: "Aggro/Midrange",
            description:
                "Play creatures and equip them. In the late game, use your equipment to suit up enormous attackers and keep the pressure on.",
        },
        {
            colors: [GREEN_COLOR, BLUE_COLOR],
            expanded: guExpanded,
            setExpanded: setGuExpanded,
            name: "Flash",
            role: "Control",
            description:
                "Never tap out again! Combine instants with repeatable activated abilities to keep the cards flowing and your opponent guessing.",
        },
    ];

    function getRow(archetype) {
        return (
            <tr key={archetype.name}>
                <td className="colors">{archetype.colors.map(getManaSymbol)}</td>
                <td className={`archetype-description ${archetype.expanded ? "" : "collapsed"}`}>
                    <button
                        onClick={() => archetype.setExpanded(!archetype.expanded)}
                        aria-expanded={archetype.expanded}
                    >
                        <div className="arrow" aria-hidden="true">
                            {archetype.expanded ? "▾" : "▸"}
                        </div>
                        <div className="text">
                            <h2>{archetype.name}</h2>
                            <small>({archetype.role})</small>
                        </div>
                    </button>
                    <p>{archetype.description}</p>
                </td>
            </tr>
        );
    }

    return (
        <>
            <PageHead
                title="Archetypes · Space the Convergence"
                description="The ten two-color archetypes in Space the Convergence, a fan-made Magic: The Gathering set, and how each one plays."
                previewImage={previewImage}
            />
            <main className="archetypes-page">
                <div className="background-image-container">
                    <ResponsiveImage image={stcMainSplash} alt="" className="background-image" />
                </div>
                <div className="container">
                    <h1>Archetypes</h1>
                    <table>
                        <tbody>{archetypes.map(getRow)}</tbody>
                    </table>
                </div>
            </main>
        </>
    );
}

function getManaSymbol(color) {
    const { name, Symbol } = MANA_SYMBOLS[color];
    return <Symbol key={color} role="img" aria-label={name} />;
}
