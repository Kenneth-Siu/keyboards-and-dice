import twoaSplash from "../../../../../data/twoa/twoaSplash.jpg?backdrop";
import _1 from "../../../../../data/twoa/investigators/SunnyLebeau.jpg";
import _1a from "../../../../../data/twoa/investigators/SunnyLebeau (Back).jpg";
import _2 from "../../../../../data/twoa/investigators/ReinaRoja.jpg";
import _2a from "../../../../../data/twoa/investigators/ReinaRoja (Back).jpg";
import _3 from "../../../../../data/twoa/investigators/HayleyKaplan.jpg";
import _3a from "../../../../../data/twoa/investigators/HayleyKaplan (Back).jpg";
import _4 from "../../../../../data/twoa/investigators/RielleKitPeddler.jpg";
import _4a from "../../../../../data/twoa/investigators/RielleKitPeddler (Back).jpg";
import _5 from "../../../../../data/twoa/investigators/GabrielSantiago.jpg";
import _5a from "../../../../../data/twoa/investigators/GabrielSantiago (Back).jpg";
import _6 from "../../../../../data/twoa/investigators/ArmandGeistWalker.jpg";
import _6a from "../../../../../data/twoa/investigators/ArmandGeistWalker (Back).jpg";
import _7 from "../../../../../data/twoa/investigators/Quetzal.jpg";
import _7a from "../../../../../data/twoa/investigators/Quetzal (Back).jpg";
import _8 from "../../../../../data/twoa/investigators/TaoSalonga.jpg";
import _8a from "../../../../../data/twoa/investigators/TaoSalonga (Back).jpg";
import _9 from "../../../../../data/twoa/investigators/HoshikoShiro.jpg";
import _9a from "../../../../../data/twoa/investigators/HoshikoShiro (Back).jpg";
import _10 from "../../../../../data/twoa/investigators/HoshikoShiroMystic.jpg";
import _11 from "../../../../../data/twoa/investigators/ZahyaSadeghi.jpg";
import _11a from "../../../../../data/twoa/investigators/ZahyaSadeghi (Back).jpg";
import _12 from "../../../../../data/twoa/investigators/MaxX.jpg";
import _12a from "../../../../../data/twoa/investigators/MaxX (Back).jpg";
import _13 from "../../../../../data/twoa/investigators/Fenris.jpg";
import _13a from "../../../../../data/twoa/investigators/Fenris (Back).jpg";
import _14 from "../../../../../data/twoa/investigators/size44raised4AnotherDayAnotherPaycheck (Front).jpg";
import _15 from "../../../../../data/twoa/investigators/EmployeeStrike (Front).jpg";
import _16 from "../../../../../data/twoa/investigators/DeepRed (Front).jpg";
import _17 from "../../../../../data/twoa/investigators/Pawn (Front).jpg";
import _18 from "../../../../../data/twoa/investigators/Knight (Front).jpg";
import _19 from "../../../../../data/twoa/investigators/Bishop (Front).jpg";
import _20 from "../../../../../data/twoa/investigators/Rook (Front).jpg";
import _21 from "../../../../../data/twoa/investigators/Queen (Front).jpg";
import _22 from "../../../../../data/twoa/investigators/Checkmate (Front).jpg";
import _23 from "../../../../../data/twoa/investigators/Zugzwang (Front).jpg";
import _24 from "../../../../../data/twoa/investigators/Comet (Front).jpg";
import _25 from "../../../../../data/twoa/investigators/TheStarsAreWrong (Front).jpg";
import _26 from "../../../../../data/twoa/investigators/FalseEcho (Front).jpg";
import _27 from "../../../../../data/twoa/investigators/ImmolationScript (Front).jpg";
import _28 from "../../../../../data/twoa/investigators/InsideJob (Front).jpg";
import _29 from "../../../../../data/twoa/investigators/MalapertMemories (Front).jpg";
import _30 from "../../../../../data/twoa/investigators/TheSupplier (Front).jpg";
import _31 from "../../../../../data/twoa/investigators/Iknowjusttheguy (Front).jpg";
import _32 from "../../../../../data/twoa/investigators/RaymondFlint (Front).jpg";
import _33 from "../../../../../data/twoa/investigators/DataFolding (Front).jpg";
import _34 from "../../../../../data/twoa/investigators/SequencingFailure (Front).jpg";
import _35 from "../../../../../data/twoa/investigators/DZMZOptimizer (Front).jpg";
import _36 from "../../../../../data/twoa/investigators/Heartstrings (Front).jpg";
import _37 from "../../../../../data/twoa/investigators/Keiko (Front).jpg";
import _38 from "../../../../../data/twoa/investigators/FencerFueno (Front).jpg";
import _39 from "../../../../../data/twoa/investigators/MysticMaemi (Front).jpg";
import _40 from "../../../../../data/twoa/investigators/PaladinPoemu (Front).jpg";
import _41 from "../../../../../data/twoa/investigators/TricksterTaka (Front).jpg";
import _42 from "../../../../../data/twoa/investigators/Isolation (Front).jpg";
import _43 from "../../../../../data/twoa/investigators/ZahyasLedger (Front).jpg";
import _44 from "../../../../../data/twoa/investigators/Morecorpinterference (Front).jpg";
import _45 from "../../../../../data/twoa/investigators/AmpedUp (Front).jpg";
import _46 from "../../../../../data/twoa/investigators/DayJob (Front).jpg";
import _47 from "../../../../../data/twoa/investigators/Wyldside (Front).jpg";
import _48 from "../../../../../data/twoa/investigators/Ireress (Front).jpg";
import "./CardImageGallery.scss";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";

// Wider than drawn: small card text is blurry at the exact width.
const INVESTIGATOR_SIZES = "(max-width: 659px) 100vw, (max-width: 1007px) 375px, 477px";
const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 1007px) 197px, 375px";

export default function Investigators() {
    return (
        <>
            <title>Investigators · The Worlds of Android · Keyboards &amp; Dice</title>
            <main className="twoa-card-image-gallery">
                <div className="background-image-container">
                    <ResponsiveImage image={twoaSplash} className="background-image" />
                </div>
                <div className="container">
                    <h1>Investigators</h1>
                    <section className="investigators">
                        <div className="investigators-grid">
                            <CardImage image={_1} sizes={INVESTIGATOR_SIZES} />
                            <CardImage image={_1a} sizes={INVESTIGATOR_SIZES} />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_14} sizes={CARD_SIZES} />
                            <CardImage image={_15} sizes={CARD_SIZES} />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_2} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_2a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_16} sizes={CARD_SIZES} lazy />
                            <CardImage image={_17} sizes={CARD_SIZES} lazy />
                            <CardImage image={_18} sizes={CARD_SIZES} lazy />
                            <CardImage image={_19} sizes={CARD_SIZES} lazy />
                            <CardImage image={_20} sizes={CARD_SIZES} lazy />
                            <CardImage image={_21} sizes={CARD_SIZES} lazy />
                            <CardImage image={_22} sizes={CARD_SIZES} lazy />
                            <CardImage image={_23} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_3} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_3a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_24} sizes={CARD_SIZES} lazy />
                            <CardImage image={_25} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_4} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_4a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_26} sizes={CARD_SIZES} lazy />
                            <CardImage image={_27} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_5} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_5a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_28} sizes={CARD_SIZES} lazy />
                            <CardImage image={_29} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_6} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_6a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_30} sizes={CARD_SIZES} lazy />
                            <CardImage image={_31} sizes={CARD_SIZES} lazy />
                            <CardImage image={_32} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_7} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_7a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_33} sizes={CARD_SIZES} lazy />
                            <CardImage image={_34} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_8} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_8a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_35} sizes={CARD_SIZES} lazy />
                            <CardImage image={_36} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_9} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_9a} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_10} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_37} sizes={CARD_SIZES} lazy />
                            <CardImage image={_38} sizes={CARD_SIZES} lazy />
                            <CardImage image={_39} sizes={CARD_SIZES} lazy />
                            <CardImage image={_40} sizes={CARD_SIZES} lazy />
                            <CardImage image={_41} sizes={CARD_SIZES} lazy />
                            <CardImage image={_42} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_11} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_11a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_43} sizes={CARD_SIZES} lazy />
                            <CardImage image={_44} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_12} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_12a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_45} sizes={CARD_SIZES} lazy />
                            <CardImage image={_46} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_13} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_13a} sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_47} sizes={CARD_SIZES} lazy />
                            <CardImage image={_48} sizes={CARD_SIZES} lazy />
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
