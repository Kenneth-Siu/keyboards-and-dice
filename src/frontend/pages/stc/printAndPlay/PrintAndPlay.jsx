import React from "react";
import { COMMON_RARITY, MYTHIC_RARITY, RARE_RARITY, UNCOMMON_RARITY } from "../../../../config.js";
import cardList from "../../../../shared/cardList.js";
import "./PrintAndPlay.scss";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/stcMainSplash.jpg?preview";

const IMAGE_FOLDER = "../../../../../data/cardImages";
const originalImageUrlsByPath = import.meta.glob("../../../../../data/cardImages/*.jpg", {
    eager: true,
    import: "default",
    query: "?url",
});

export default function PrintAndPlay() {
    return (
        <>
            <PageHead
                title="Print and Play · Space the Convergence"
                description="Every card in Space the Convergence, a fan-made Magic: The Gathering set, sized to print, with extra copies of the commons and uncommons for drafting."
                previewImage={previewImage}
            />
            <main className="print-and-play-page">
                {[
                    ...cardList.filter((card) => card.rarity === MYTHIC_RARITY),
                    ...cardList.filter((card) => card.rarity === RARE_RARITY),
                    ...cardList.filter((card) => card.rarity === UNCOMMON_RARITY),
                    ...cardList.filter((card) => card.rarity === COMMON_RARITY),
                ].map((card) => {
                    if (card.rarity === COMMON_RARITY) {
                        return (
                            <React.Fragment key={card.cardId}>
                                <OriginalCardImage card={card} />
                                <OriginalCardImage card={card} />
                                <OriginalCardImage card={card} />
                                <OriginalCardImage card={card} />
                            </React.Fragment>
                        );
                    }
                    if (card.rarity === UNCOMMON_RARITY) {
                        return (
                            <React.Fragment key={card.cardId}>
                                <OriginalCardImage card={card} />
                                <OriginalCardImage card={card} />
                            </React.Fragment>
                        );
                    }
                    return <OriginalCardImage key={card.cardId} card={card} />;
                })}
            </main>
        </>
    );
}

function OriginalCardImage({ card }) {
    return (
        <img
            src={originalImageUrlsByPath[`${IMAGE_FOLDER}/${card.imageName}`]}
            alt={card.name}
            width={card.image.w}
            height={card.image.h}
        />
    );
}
