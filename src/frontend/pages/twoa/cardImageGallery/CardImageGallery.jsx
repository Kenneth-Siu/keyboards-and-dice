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
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/twoa/playerCardsSplash.jpg?preview";

// Wider than drawn: small card text is blurry at the exact width.
const INVESTIGATOR_SIZES = "(max-width: 659px) 100vw, (max-width: 1007px) 375px, 477px";
const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 1007px) 197px, 375px";

export default function Investigators() {
    return (
        <>
            <PageHead
                title="Investigators · The Worlds of Android"
                description="The 12 new investigators in The Worlds of Android, a fan-made campaign for Arkham Horror: The Card Game, and the cards made for their decks."
                previewImage={previewImage}
            />
            <main className="twoa-card-image-gallery">
                <div className="background-image-container">
                    <ResponsiveImage image={twoaSplash} alt="" className="background-image" />
                </div>
                <div className="container">
                    <h1>Investigators</h1>
                    <section className="investigators">
                        <div className="investigators-grid">
                            <CardImage image={_1} alt="Sunny Lebeau" sizes={INVESTIGATOR_SIZES} />
                            <CardImage image={_1a} alt="Sunny Lebeau (back)" sizes={INVESTIGATOR_SIZES} />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_14} alt="Another Day, Another Paycheck" sizes={CARD_SIZES} />
                            <CardImage image={_15} alt="Employee Strike" sizes={CARD_SIZES} />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_2} alt="Reina Roja" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_2a} alt="Reina Roja (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_16} alt="Deep Red" sizes={CARD_SIZES} lazy />
                            <CardImage image={_17} alt="Pawn" sizes={CARD_SIZES} lazy />
                            <CardImage image={_18} alt="Knight" sizes={CARD_SIZES} lazy />
                            <CardImage image={_19} alt="Bishop" sizes={CARD_SIZES} lazy />
                            <CardImage image={_20} alt="Rook" sizes={CARD_SIZES} lazy />
                            <CardImage image={_21} alt="Queen" sizes={CARD_SIZES} lazy />
                            <CardImage image={_22} alt="Checkmate" sizes={CARD_SIZES} lazy />
                            <CardImage image={_23} alt="Zugzwang" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_3} alt="Hayley Kaplan" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_3a} alt="Hayley Kaplan (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_24} alt="Comet" sizes={CARD_SIZES} lazy />
                            <CardImage image={_25} alt="The Stars Are Wrong" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_4} alt='Rielle "Kit" Peddler' sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_4a} alt='Rielle "Kit" Peddler (back)' sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_26} alt="False Echo" sizes={CARD_SIZES} lazy />
                            <CardImage image={_27} alt="Immolation Script" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_5} alt="Gabriel Santiago" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_5a} alt="Gabriel Santiago (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_28} alt="Inside Job" sizes={CARD_SIZES} lazy />
                            <CardImage image={_29} alt="Malapert Memories" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_6} alt='Armand "Geist" Walker' sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_6a} alt='Armand "Geist" Walker (back)' sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_30} alt="The Supplier" sizes={CARD_SIZES} lazy />
                            <CardImage image={_31} alt='"I know just the guy..."' sizes={CARD_SIZES} lazy />
                            <CardImage image={_32} alt="Raymond Flint" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_7} alt="Quetzal" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_7a} alt="Quetzal (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_33} alt="Data Folding" sizes={CARD_SIZES} lazy />
                            <CardImage image={_34} alt="Sequencing Failure" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_8} alt="Tāo Salonga" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_8a} alt="Tāo Salonga (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_35} alt="DZMZ Optimizer" sizes={CARD_SIZES} lazy />
                            <CardImage image={_36} alt="Heartstrings" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_9} alt="Hoshiko Shiro" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_9a} alt="Hoshiko Shiro (back)" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_10} alt="Hoshiko Shiro, Mahou Shoujo" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_37} alt="Keiko" sizes={CARD_SIZES} lazy />
                            <CardImage image={_38} alt="Fencer Fueno" sizes={CARD_SIZES} lazy />
                            <CardImage image={_39} alt="Mystic Maemi" sizes={CARD_SIZES} lazy />
                            <CardImage image={_40} alt="Paladin Poemu" sizes={CARD_SIZES} lazy />
                            <CardImage image={_41} alt="Trickster Taka" sizes={CARD_SIZES} lazy />
                            <CardImage image={_42} alt="Isolation" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_11} alt="Zahya Sadeghi" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_11a} alt="Zahya Sadeghi (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_43} alt="Zahya's Ledger" sizes={CARD_SIZES} lazy />
                            <CardImage image={_44} alt='"More corp interference..."' sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_12} alt="MaxX" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_12a} alt="MaxX (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_45} alt="Amped Up" sizes={CARD_SIZES} lazy />
                            <CardImage image={_46} alt="Day Job" sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={_13} alt="Fenris" sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage image={_13a} alt="Fenris (back)" sizes={INVESTIGATOR_SIZES} lazy />
                        </div>
                        <div className="card-grid">
                            <CardImage image={_47} alt="Wyldside" sizes={CARD_SIZES} lazy />
                            <CardImage image={_48} alt="Ireress" sizes={CARD_SIZES} lazy />
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
