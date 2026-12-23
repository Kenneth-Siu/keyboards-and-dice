import cardList from "../../../../shared/darkhamCardList.js";
import "./PrintAndPlay.scss";
import PrintedCard from "./PrintedCard.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/Darkham/playerCardsSplash.jpg?preview";

export default function DarkhamPrintAndPlayPlayer() {
    return (
        <>
            <PageHead
                title="Print and Play (Player Cards) · Darkham Horror"
                description="The investigator and player cards for Darkham Horror, a fan-made campaign for Arkham Horror: The Card Game, sized to print from your browser."
                previewImage={previewImage}
            />
            <main className="darkham-print-and-play-page">
                <section>
                    {getCardImages(cardList.investigators)}
                    {getCardImages(cardList.playerCards)}
                </section>
                <section className="investigator-tokens">
                    {cardList.cardImages
                        .slice(cardList.investigatorTokens.startIndex, cardList.investigatorTokens.endIndex)
                        .map((cardImage, index) => {
                            return (
                                <PrintedCard
                                    key={cardList.investigatorTokens.startIndex + index}
                                    src={cardImage}
                                    className="investigator-token"
                                />
                            );
                        })}
                </section>
            </main>
        </>
    );
}

function getCardImages(group) {
    return cardList.cardImages.slice(group.startIndex, group.endIndex).map((cardImage, index) => {
        return <PrintedCard key={group.startIndex + index} src={cardImage} />;
    });
}
