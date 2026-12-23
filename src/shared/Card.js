export default class Card {
    constructor(rawCard, image) {
        this.cardId = rawCard.cardId;
        this.name = rawCard.name;
        this.imageName = rawCard.imageName;
        this.image = image;
        this.color = rawCard.color;
        this.rarity = rawCard.rarity;
        this.grade = rawCard.notes.grade;
    }
}
