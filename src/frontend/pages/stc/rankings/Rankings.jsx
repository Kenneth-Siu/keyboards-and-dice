import React, { useState } from "react";
import { CARD_GRADES } from "../../../../config.js";
import cardList from "../../../../shared/cardList.js";
import CardFilters, { filterCards } from "../../../components/CardFilters.jsx";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import stcMainSplash from "../../../../../data/stcMainSplash.jpg?backdrop";
import "./Rankings.scss";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/stcMainSplash.jpg?preview";

const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 919px) 33vw, (max-width: 1839px) 295px, 14vw";
const FIRST_SCREEN_CARD_COUNT = 8;

export default function Rankings() {
    const [filtersOn, setFiltersOn] = useState([]);

    const grades = CARD_GRADES.map((grade) => ({
        grade: grade,
        cards: filterCards(cardList, filtersOn).filter((card) => card.grade === grade),
    }));
    const firstScreenCards = grades.flatMap((grade) => grade.cards).slice(0, FIRST_SCREEN_CARD_COUNT);

    return (
        <>
            <PageHead
                title="Rankings · Space the Convergence"
                description="Every card in Space the Convergence, a fan-made Magic: The Gathering set, ranked by power with grades from A+ to F."
                previewImage={previewImage}
            />
            <main className="rankings-page">
                <div className="background-image-container">
                    <ResponsiveImage image={stcMainSplash} alt="" className="background-image" />
                </div>
                <div className="container">
                    <h1>Card Power Rankings</h1>
                    <CardFilters filtersOn={filtersOn} onChange={setFiltersOn} />
                    <table>
                        <tbody>
                            <tr>
                                {grades.map((grade) => (
                                    <th key={grade.grade}>{grade.grade}</th>
                                ))}
                            </tr>
                            <tr>
                                {grades.map((grade) => (
                                    <td key={grade.grade} className={grade.cards.length === 0 ? "fade" : ""}>
                                        {grade.cards.length || "−"}
                                    </td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                    {grades.map((grade) => (
                        <React.Fragment key={grade.grade}>
                            <h2>
                                {grade.grade}{" "}
                                <small>
                                    ({grade.cards.length} card{grade.cards.length !== 1 ? "s" : ""})
                                </small>
                            </h2>
                            <div className="grade-section-content">
                                {grade.cards.map((card) => (
                                    <CardImage
                                        key={card.cardId}
                                        image={card.image}
                                        alt={card.name}
                                        sizes={CARD_SIZES}
                                        lazy={!firstScreenCards.includes(card)}
                                    />
                                ))}
                                {grade.cards.length === 0 && <p className="no-cards">None</p>}
                            </div>
                        </React.Fragment>
                    ))}
                </div>
            </main>
        </>
    );
}
