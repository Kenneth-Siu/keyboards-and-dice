import { useState } from "react";
import cardList from "../../../../shared/cardList.js";
import stcMainSplash from "../../../../../data/stcMainSplash.jpg?backdrop";
import "./CardImageGallery.scss";
import CardFilters, { filterCards } from "../../../components/CardFilters.jsx";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/stcMainSplash.jpg?preview";

const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 919px) 33vw, 242px";
const FIRST_SCREEN_CARD_COUNT = 8;

export default function CardImageGallery() {
    const [filtersOn, setFiltersOn] = useState([]);

    return (
        <>
            <PageHead
                title="Card Image Gallery · Space the Convergence"
                description="Pictures of all 273 cards in Space the Convergence, a fan-made Magic: The Gathering set, with filters for color and rarity."
                previewImage={previewImage}
            />
            <main className="card-image-gallery-page">
                <div className="background-image-container">
                    <ResponsiveImage image={stcMainSplash} alt="" className="background-image" />
                </div>
                <div className="container">
                    <h1>Card Image Gallery</h1>
                    <p className="num-of-cards">{cardList.length} cards</p>
                    <div className="card-grid">
                        {filterCards(cardList, filtersOn).map((card, index) => (
                            <CardImage
                                key={card.cardId}
                                image={card.image}
                                alt={card.name}
                                sizes={CARD_SIZES}
                                lazy={index >= FIRST_SCREEN_CARD_COUNT}
                            />
                        ))}
                    </div>
                    <CardFilters filtersOn={filtersOn} onChange={setFiltersOn} />
                </div>
            </main>
        </>
    );
}
