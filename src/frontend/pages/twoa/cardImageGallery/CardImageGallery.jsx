import twoaSplash from "../../../../../data/twoa/twoaSplash.jpg?backdrop";
import sunnyLebeau from "../../../../../data/twoa/investigators/SunnyLebeau.jpg";
import sunnyLebeauBack from "../../../../../data/twoa/investigators/SunnyLebeau (Back).jpg";
import reinaRoja from "../../../../../data/twoa/investigators/ReinaRoja.jpg";
import reinaRojaBack from "../../../../../data/twoa/investigators/ReinaRoja (Back).jpg";
import hayleyKaplan from "../../../../../data/twoa/investigators/HayleyKaplan.jpg";
import hayleyKaplanBack from "../../../../../data/twoa/investigators/HayleyKaplan (Back).jpg";
import rielleKitPeddler from "../../../../../data/twoa/investigators/RielleKitPeddler.jpg";
import rielleKitPeddlerBack from "../../../../../data/twoa/investigators/RielleKitPeddler (Back).jpg";
import gabrielSantiago from "../../../../../data/twoa/investigators/GabrielSantiago.jpg";
import gabrielSantiagoBack from "../../../../../data/twoa/investigators/GabrielSantiago (Back).jpg";
import armandGeistWalker from "../../../../../data/twoa/investigators/ArmandGeistWalker.jpg";
import armandGeistWalkerBack from "../../../../../data/twoa/investigators/ArmandGeistWalker (Back).jpg";
import quetzal from "../../../../../data/twoa/investigators/Quetzal.jpg";
import quetzalBack from "../../../../../data/twoa/investigators/Quetzal (Back).jpg";
import taoSalonga from "../../../../../data/twoa/investigators/TaoSalonga.jpg";
import taoSalongaBack from "../../../../../data/twoa/investigators/TaoSalonga (Back).jpg";
import hoshikoShiro from "../../../../../data/twoa/investigators/HoshikoShiro.jpg";
import hoshikoShiroBack from "../../../../../data/twoa/investigators/HoshikoShiro (Back).jpg";
import hoshikoShiroMahouShoujo from "../../../../../data/twoa/investigators/HoshikoShiroMystic.jpg";
import zahyaSadeghi from "../../../../../data/twoa/investigators/ZahyaSadeghi.jpg";
import zahyaSadeghiBack from "../../../../../data/twoa/investigators/ZahyaSadeghi (Back).jpg";
import maxx from "../../../../../data/twoa/investigators/MaxX.jpg";
import maxxBack from "../../../../../data/twoa/investigators/MaxX (Back).jpg";
import fenris from "../../../../../data/twoa/investigators/Fenris.jpg";
import fenrisBack from "../../../../../data/twoa/investigators/Fenris (Back).jpg";
import anotherDayAnotherPaycheck from "../../../../../data/twoa/investigators/size44raised4AnotherDayAnotherPaycheck (Front).jpg";
import employeeStrike from "../../../../../data/twoa/investigators/EmployeeStrike (Front).jpg";
import deepRed from "../../../../../data/twoa/investigators/DeepRed (Front).jpg";
import pawn from "../../../../../data/twoa/investigators/Pawn (Front).jpg";
import knight from "../../../../../data/twoa/investigators/Knight (Front).jpg";
import bishop from "../../../../../data/twoa/investigators/Bishop (Front).jpg";
import rook from "../../../../../data/twoa/investigators/Rook (Front).jpg";
import queen from "../../../../../data/twoa/investigators/Queen (Front).jpg";
import checkmate from "../../../../../data/twoa/investigators/Checkmate (Front).jpg";
import zugzwang from "../../../../../data/twoa/investigators/Zugzwang (Front).jpg";
import comet from "../../../../../data/twoa/investigators/Comet (Front).jpg";
import theStarsAreWrong from "../../../../../data/twoa/investigators/TheStarsAreWrong (Front).jpg";
import falseEcho from "../../../../../data/twoa/investigators/FalseEcho (Front).jpg";
import immolationScript from "../../../../../data/twoa/investigators/ImmolationScript (Front).jpg";
import insideJob from "../../../../../data/twoa/investigators/InsideJob (Front).jpg";
import malapertMemories from "../../../../../data/twoa/investigators/MalapertMemories (Front).jpg";
import theSupplier from "../../../../../data/twoa/investigators/TheSupplier (Front).jpg";
import iKnowJustTheGuy from "../../../../../data/twoa/investigators/Iknowjusttheguy (Front).jpg";
import raymondFlint from "../../../../../data/twoa/investigators/RaymondFlint (Front).jpg";
import dataFolding from "../../../../../data/twoa/investigators/DataFolding (Front).jpg";
import sequencingFailure from "../../../../../data/twoa/investigators/SequencingFailure (Front).jpg";
import dzmzOptimizer from "../../../../../data/twoa/investigators/DZMZOptimizer (Front).jpg";
import heartstrings from "../../../../../data/twoa/investigators/Heartstrings (Front).jpg";
import keiko from "../../../../../data/twoa/investigators/Keiko (Front).jpg";
import fencerFueno from "../../../../../data/twoa/investigators/FencerFueno (Front).jpg";
import mysticMaemi from "../../../../../data/twoa/investigators/MysticMaemi (Front).jpg";
import paladinPoemu from "../../../../../data/twoa/investigators/PaladinPoemu (Front).jpg";
import tricksterTaka from "../../../../../data/twoa/investigators/TricksterTaka (Front).jpg";
import isolation from "../../../../../data/twoa/investigators/Isolation (Front).jpg";
import zahyasLedger from "../../../../../data/twoa/investigators/ZahyasLedger (Front).jpg";
import moreCorpInterference from "../../../../../data/twoa/investigators/Morecorpinterference (Front).jpg";
import ampedUp from "../../../../../data/twoa/investigators/AmpedUp (Front).jpg";
import dayJob from "../../../../../data/twoa/investigators/DayJob (Front).jpg";
import wyldside from "../../../../../data/twoa/investigators/Wyldside (Front).jpg";
import ireress from "../../../../../data/twoa/investigators/Ireress (Front).jpg";
import "./CardImageGallery.scss";
import { ARKHAM_CARD_NAMES } from "../../../../shared/arkhamCardNames.js";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/twoa/playerCardsSplash.jpg?preview";

// Wider than drawn: small card text is blurry at the exact width.
const INVESTIGATOR_SIZES = "(max-width: 659px) 100vw, (max-width: 1007px) 375px, 477px";
const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 1007px) 197px, 375px";

export default function CardImageGallery() {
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
                            <CardImage
                                image={sunnyLebeau}
                                alt={ARKHAM_CARD_NAMES.sunnyLebeau}
                                sizes={INVESTIGATOR_SIZES}
                            />
                            <CardImage
                                image={sunnyLebeauBack}
                                alt={`${ARKHAM_CARD_NAMES.sunnyLebeau} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={anotherDayAnotherPaycheck}
                                alt={ARKHAM_CARD_NAMES.anotherDayAnotherPaycheck}
                                sizes={CARD_SIZES}
                            />
                            <CardImage
                                image={employeeStrike}
                                alt={ARKHAM_CARD_NAMES.employeeStrike}
                                sizes={CARD_SIZES}
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={reinaRoja}
                                alt={ARKHAM_CARD_NAMES.reinaRoja}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={reinaRojaBack}
                                alt={`${ARKHAM_CARD_NAMES.reinaRoja} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={deepRed} alt={ARKHAM_CARD_NAMES.deepRed} sizes={CARD_SIZES} lazy />
                            <CardImage image={pawn} alt={ARKHAM_CARD_NAMES.pawn} sizes={CARD_SIZES} lazy />
                            <CardImage image={knight} alt={ARKHAM_CARD_NAMES.knight} sizes={CARD_SIZES} lazy />
                            <CardImage image={bishop} alt={ARKHAM_CARD_NAMES.bishop} sizes={CARD_SIZES} lazy />
                            <CardImage image={rook} alt={ARKHAM_CARD_NAMES.rook} sizes={CARD_SIZES} lazy />
                            <CardImage image={queen} alt={ARKHAM_CARD_NAMES.queen} sizes={CARD_SIZES} lazy />
                            <CardImage image={checkmate} alt={ARKHAM_CARD_NAMES.checkmate} sizes={CARD_SIZES} lazy />
                            <CardImage image={zugzwang} alt={ARKHAM_CARD_NAMES.zugzwang} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={hayleyKaplan}
                                alt={ARKHAM_CARD_NAMES.hayleyKaplan}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={hayleyKaplanBack}
                                alt={`${ARKHAM_CARD_NAMES.hayleyKaplan} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={comet} alt={ARKHAM_CARD_NAMES.comet} sizes={CARD_SIZES} lazy />
                            <CardImage
                                image={theStarsAreWrong}
                                alt={ARKHAM_CARD_NAMES.theStarsAreWrong}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={rielleKitPeddler}
                                alt={ARKHAM_CARD_NAMES.rielleKitPeddler}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={rielleKitPeddlerBack}
                                alt={`${ARKHAM_CARD_NAMES.rielleKitPeddler} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={falseEcho} alt={ARKHAM_CARD_NAMES.falseEcho} sizes={CARD_SIZES} lazy />
                            <CardImage
                                image={immolationScript}
                                alt={ARKHAM_CARD_NAMES.immolationScript}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={gabrielSantiago}
                                alt={ARKHAM_CARD_NAMES.gabrielSantiago}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={gabrielSantiagoBack}
                                alt={`${ARKHAM_CARD_NAMES.gabrielSantiago} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={insideJob} alt={ARKHAM_CARD_NAMES.insideJob} sizes={CARD_SIZES} lazy />
                            <CardImage
                                image={malapertMemories}
                                alt={ARKHAM_CARD_NAMES.malapertMemories}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={armandGeistWalker}
                                alt={ARKHAM_CARD_NAMES.armandGeistWalker}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={armandGeistWalkerBack}
                                alt={`${ARKHAM_CARD_NAMES.armandGeistWalker} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={theSupplier}
                                alt={ARKHAM_CARD_NAMES.theSupplier}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={iKnowJustTheGuy}
                                alt={ARKHAM_CARD_NAMES.iKnowJustTheGuy}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={raymondFlint}
                                alt={ARKHAM_CARD_NAMES.raymondFlint}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={quetzal}
                                alt={ARKHAM_CARD_NAMES.quetzal}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={quetzalBack}
                                alt={`${ARKHAM_CARD_NAMES.quetzal} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={dataFolding}
                                alt={ARKHAM_CARD_NAMES.dataFolding}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={sequencingFailure}
                                alt={ARKHAM_CARD_NAMES.sequencingFailure}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={taoSalonga}
                                alt={ARKHAM_CARD_NAMES.taoSalonga}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={taoSalongaBack}
                                alt={`${ARKHAM_CARD_NAMES.taoSalonga} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={dzmzOptimizer}
                                alt={ARKHAM_CARD_NAMES.dzmzOptimizer}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={heartstrings}
                                alt={ARKHAM_CARD_NAMES.heartstrings}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={hoshikoShiro}
                                alt={ARKHAM_CARD_NAMES.hoshikoShiro}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={hoshikoShiroBack}
                                alt={`${ARKHAM_CARD_NAMES.hoshikoShiro} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={hoshikoShiroMahouShoujo}
                                alt={ARKHAM_CARD_NAMES.hoshikoShiroMahouShoujo}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={keiko} alt={ARKHAM_CARD_NAMES.keiko} sizes={CARD_SIZES} lazy />
                            <CardImage
                                image={fencerFueno}
                                alt={ARKHAM_CARD_NAMES.fencerFueno}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={mysticMaemi}
                                alt={ARKHAM_CARD_NAMES.mysticMaemi}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={paladinPoemu}
                                alt={ARKHAM_CARD_NAMES.paladinPoemu}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={tricksterTaka}
                                alt={ARKHAM_CARD_NAMES.tricksterTaka}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage image={isolation} alt={ARKHAM_CARD_NAMES.isolation} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={zahyaSadeghi}
                                alt={ARKHAM_CARD_NAMES.zahyaSadeghi}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={zahyaSadeghiBack}
                                alt={`${ARKHAM_CARD_NAMES.zahyaSadeghi} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={zahyasLedger}
                                alt={ARKHAM_CARD_NAMES.zahyasLedger}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={moreCorpInterference}
                                alt={ARKHAM_CARD_NAMES.moreCorpInterference}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={maxx} alt={ARKHAM_CARD_NAMES.maxx} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage
                                image={maxxBack}
                                alt={`${ARKHAM_CARD_NAMES.maxx} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={ampedUp} alt={ARKHAM_CARD_NAMES.ampedUp} sizes={CARD_SIZES} lazy />
                            <CardImage image={dayJob} alt={ARKHAM_CARD_NAMES.dayJob} sizes={CARD_SIZES} lazy />
                        </div>
                        <div className="investigators-grid">
                            <CardImage image={fenris} alt={ARKHAM_CARD_NAMES.fenris} sizes={INVESTIGATOR_SIZES} lazy />
                            <CardImage
                                image={fenrisBack}
                                alt={`${ARKHAM_CARD_NAMES.fenris} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={wyldside} alt={ARKHAM_CARD_NAMES.wyldside} sizes={CARD_SIZES} lazy />
                            <CardImage image={ireress} alt={ARKHAM_CARD_NAMES.ireress} sizes={CARD_SIZES} lazy />
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
