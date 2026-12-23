import Card from "./Card.js";
import rawCardList from "../../data/rawCardList.js";

const IMAGE_FOLDER = "../../data/cardImages";
const cardImagesByPath = import.meta.glob("../../data/cardImages/*.jpg", { eager: true, import: "default" });

const cardList = rawCardList
    .map((rawCard) => new Card(rawCard, cardImagesByPath[`${IMAGE_FOLDER}/${rawCard.imageName}`]))
    .sort((a, b) => a.cardId - b.cardId);
export default cardList;

export function getCard(cardId) {
    return cardList.find((card) => card.cardId === cardId);
}
