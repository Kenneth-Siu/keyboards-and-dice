import darkhamSplash from "../../../../../data/Darkham/darkhamSplash.jpg?backdrop";
import _1 from "../../../../../data/Darkham/Investigators/Reynauld-de-Châtillon-Front-Face.jpg";
import _1a from "../../../../../data/Darkham/Investigators/Reynauld-de-Châtillon-Back-Face.jpg";
import _2 from "../../../../../data/Darkham/Investigators/Audrey-Bourassa-Front-Face.jpg";
import _2a from "../../../../../data/Darkham/Investigators/Audrey-Bourassa-Back-Face.jpg";
import _3 from "../../../../../data/Darkham/Investigators/Sarmentus-Front-Face.jpg";
import _3a from "../../../../../data/Darkham/Investigators/Sarmentus-Back-Face.jpg";
import _4 from "../../../../../data/Darkham/Investigators/Abdul-Alhazred-Front-Face.jpg";
import _4a from "../../../../../data/Darkham/Investigators/Abdul-Alhazred-Back-Face.jpg";
import _5 from "../../../../../data/Darkham/Investigators/Henry-Bigby-Front-Face.jpg";
import _5a from "../../../../../data/Darkham/Investigators/Henry-Bigby-Back-Face.jpg";
import _6 from "../../../../../data/Darkham/Investigators/Beast-Within-Front-Face.jpg";
import _6a from "../../../../../data/Darkham/Investigators/Beast-Within-Back-Face.jpg";
import _7 from "../../../../../data/Darkham/Investigators/The-Long-Crusade-Front-Face.jpg";
import _8 from "../../../../../data/Darkham/Investigators/Thirst-for-Justice-Front-Face.jpg";
import _9 from "../../../../../data/Darkham/Investigators/Shadowlace-Front-Face.jpg";
import _10 from "../../../../../data/Darkham/Investigators/Reclaiming-the-Family-Name-Front-Face.jpg";
import _11 from "../../../../../data/Darkham/Investigators/Finale-Front-Face.jpg";
import _12 from "../../../../../data/Darkham/Investigators/Tyrant's-Enforcer-Front-Face.jpg";
import _13 from "../../../../../data/Darkham/Investigators/Mentor's-Skull-Front-Face.jpg";
import _14 from "../../../../../data/Darkham/Investigators/Damnation's-Gift-Front-Face.jpg";
import _15 from "../../../../../data/Darkham/Investigators/Osmond-Chains-Front-Face.jpg";
import _16 from "../../../../../data/Darkham/PlayerCards/Guardian/The-Hungering-Blade-Front-Face.jpg";
import _17 from "../../../../../data/Darkham/PlayerCards/Guardian/Bloodlust-Front-Face.jpg";
import _18 from "../../../../../data/Darkham/PlayerCards/Guardian/Overtime-Front-Face.jpg";
import _19 from "../../../../../data/Darkham/PlayerCards/Guardian/Overworked-Front-Face.jpg";
import _20 from "../../../../../data/Darkham/PlayerCards/Guardian/Partner-In-Crime-Front-Face.jpg";
import _21 from "../../../../../data/Darkham/PlayerCards/Guardian/Partner-In-Crime-3-Front-Face.jpg";
import _22 from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-unidentified-Front-Face.jpg";
import _23 from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-pillar-of-strength-Front-Face.jpg";
import _24 from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-pools-of-contemplation-Front-Face.jpg";
import _25 from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-port-of-calm-Front-Face.jpg";
import _26 from "../../../../../data/Darkham/PlayerCards/Seeker/Beyond-Space-and-Time-Front-Face.jpg";
import _27 from "../../../../../data/Darkham/PlayerCards/Seeker/Guidance-Front-Face.jpg";
import _28 from "../../../../../data/Darkham/PlayerCards/Seeker/Overthinking-It-Front-Face.jpg";
import _29 from "../../../../../data/Darkham/PlayerCards/Rogue/Celebration-Drinks-Front-Face.jpg";
import _30 from "../../../../../data/Darkham/PlayerCards/Rogue/Hangover-Front-Face.jpg";
import _31 from "../../../../../data/Darkham/PlayerCards/Rogue/Henry-Wan-Front-Face.jpg";
import _32 from "../../../../../data/Darkham/PlayerCards/Rogue/Moirai-Shroud-Front-Face.jpg";
import _33 from "../../../../../data/Darkham/PlayerCards/Rogue/On-a-Roll-Front-Face.jpg";
import _34 from "../../../../../data/Darkham/PlayerCards/Mystic/Dance-of-Sarnath-Front-Face.jpg";
import _35 from "../../../../../data/Darkham/PlayerCards/Mystic/Deal-with-Devils-Front-Face.jpg";
import _36 from "../../../../../data/Darkham/PlayerCards/Mystic/Devil-Collector-Front-Face.jpg";
import _37 from "../../../../../data/Darkham/PlayerCards/Mystic/Lifecycle-Front-Face.jpg";
import _38 from "../../../../../data/Darkham/PlayerCards/Mystic/Quantum-Flux-Front-Face.jpg";
import _39 from "../../../../../data/Darkham/PlayerCards/Survivor/Fate's-Child-Front-Face.jpg";
import _40 from "../../../../../data/Darkham/PlayerCards/Survivor/Happier-Times-Front-Face.jpg";
import _41 from "../../../../../data/Darkham/PlayerCards/Survivor/Troubling-Memories-Front-Face.jpg";
import _42 from "../../../../../data/Darkham/PlayerCards/Survivor/Infighting-Front-Face.jpg";
import _43 from "../../../../../data/Darkham/PlayerCards/Survivor/Lucky-Horseshoe-Front-Face.jpg";
import _44 from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Celestial-Alignment-Front-Face.jpg";
import _45 from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Astral-Alignment-Front-Face.jpg";
import _46 from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Lunar-Alignment-Front-Face.jpg";
import _47 from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Solar-Alignment-Front-Face.jpg";
import _48 from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Delusions-Front-Face.jpg";
import "./CardImageGallery.scss";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";

// Wider than drawn: small card text is blurry at the exact width.
const INVESTIGATOR_SIZES = "(max-width: 659px) 100vw, (max-width: 1007px) 375px, 477px";
const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 1007px) 197px, 375px";

export default function Darkham() {
    return (
        <>
            <title>Player Cards · Darkham Horror · Keyboards &amp; Dice</title>
            <main className="darkham-card-image-gallery">
                <div className="background-image-container">
                    <ResponsiveImage image={darkhamSplash} className="background-image" />
                </div>
                <div className="container">
                    <h1>Player Cards</h1>
                    <h2>Investigators</h2>
                    <section className="investigators">
                        <div className="investigators-grid">
                            <CardImage image={_1} sizes={INVESTIGATOR_SIZES} />
                            <CardImage image={_1a} sizes={INVESTIGATOR_SIZES} />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_7} sizes={CARD_SIZES} />
                            <CardImage image={_8} sizes={CARD_SIZES} />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_2} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_2a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_9} sizes={CARD_SIZES} lazy />
                            <CardImage image={_10} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_3} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_3a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_11} sizes={CARD_SIZES} lazy />
                            <CardImage image={_12} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_4} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_4a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_13} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_5} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_5a} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_6} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_6a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_14} sizes={CARD_SIZES} lazy />
                            <CardImage image={_15} sizes={CARD_SIZES} lazy />
                        </div>
                    </section>
                    <h2>Guardian</h2>
                    <section className="card-grid">
                        <CardImage image={_16} sizes={CARD_SIZES} lazy />
                        <CardImage image={_17} sizes={CARD_SIZES} lazy />
                        <CardImage image={_18} sizes={CARD_SIZES} lazy />
                        <CardImage image={_19} sizes={CARD_SIZES} lazy />
                        <CardImage image={_20} sizes={CARD_SIZES} lazy />
                        <CardImage image={_21} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Seeker</h2>
                    <section className="card-grid">
                        <CardImage image={_22} sizes={CARD_SIZES} lazy />
                        <CardImage image={_23} sizes={CARD_SIZES} lazy />
                        <CardImage image={_24} sizes={CARD_SIZES} lazy />
                        <CardImage image={_25} sizes={CARD_SIZES} lazy />
                        <CardImage image={_26} sizes={CARD_SIZES} lazy />
                        <CardImage image={_27} sizes={CARD_SIZES} lazy />
                        <CardImage image={_28} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Rogue</h2>
                    <section className="card-grid">
                        <CardImage image={_29} sizes={CARD_SIZES} lazy />
                        <CardImage image={_30} sizes={CARD_SIZES} lazy />
                        <CardImage image={_31} sizes={CARD_SIZES} lazy />
                        <CardImage image={_32} sizes={CARD_SIZES} lazy />
                        <CardImage image={_33} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Mystic</h2>
                    <section className="card-grid">
                        <CardImage image={_34} sizes={CARD_SIZES} lazy />
                        <CardImage image={_35} sizes={CARD_SIZES} lazy />
                        <CardImage image={_36} sizes={CARD_SIZES} lazy />
                        <CardImage image={_37} sizes={CARD_SIZES} lazy />
                        <CardImage image={_38} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Survivor</h2>
                    <section className="card-grid">
                        <CardImage image={_39} sizes={CARD_SIZES} lazy />
                        <CardImage image={_40} sizes={CARD_SIZES} lazy />
                        <CardImage image={_41} sizes={CARD_SIZES} lazy />
                        <CardImage image={_42} sizes={CARD_SIZES} lazy />
                        <CardImage image={_43} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Basic Weaknesses</h2>
                    <section className="card-grid">
                        <CardImage image={_44} sizes={CARD_SIZES} lazy />
                        <CardImage image={_45} sizes={CARD_SIZES} lazy />
                        <CardImage image={_46} sizes={CARD_SIZES} lazy />
                        <CardImage image={_47} sizes={CARD_SIZES} lazy />
                        <CardImage image={_48} sizes={CARD_SIZES} lazy />
                    </section>
                </div>
            </main>
        </>
    );
}
