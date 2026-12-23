import darkhamSplash from "../../../../../data/Darkham/darkhamSplash.jpg?backdrop";
import reynauldDeChatillon from "../../../../../data/Darkham/Investigators/Reynauld-de-Châtillon-Front-Face.jpg";
import reynauldDeChatillonBack from "../../../../../data/Darkham/Investigators/Reynauld-de-Châtillon-Back-Face.jpg";
import audreyBourassa from "../../../../../data/Darkham/Investigators/Audrey-Bourassa-Front-Face.jpg";
import audreyBourassaBack from "../../../../../data/Darkham/Investigators/Audrey-Bourassa-Back-Face.jpg";
import sarmentus from "../../../../../data/Darkham/Investigators/Sarmentus-Front-Face.jpg";
import sarmentusBack from "../../../../../data/Darkham/Investigators/Sarmentus-Back-Face.jpg";
import abdulAlhazred from "../../../../../data/Darkham/Investigators/Abdul-Alhazred-Front-Face.jpg";
import abdulAlhazredBack from "../../../../../data/Darkham/Investigators/Abdul-Alhazred-Back-Face.jpg";
import henryBigby from "../../../../../data/Darkham/Investigators/Henry-Bigby-Front-Face.jpg";
import henryBigbyBack from "../../../../../data/Darkham/Investigators/Henry-Bigby-Back-Face.jpg";
import beastWithin from "../../../../../data/Darkham/Investigators/Beast-Within-Front-Face.jpg";
import beastWithinBack from "../../../../../data/Darkham/Investigators/Beast-Within-Back-Face.jpg";
import theLongCrusade from "../../../../../data/Darkham/Investigators/The-Long-Crusade-Front-Face.jpg";
import thirstForJustice from "../../../../../data/Darkham/Investigators/Thirst-for-Justice-Front-Face.jpg";
import shadowlace from "../../../../../data/Darkham/Investigators/Shadowlace-Front-Face.jpg";
import reclaimingTheFamilyName from "../../../../../data/Darkham/Investigators/Reclaiming-the-Family-Name-Front-Face.jpg";
import finale from "../../../../../data/Darkham/Investigators/Finale-Front-Face.jpg";
import tyrantsEnforcer from "../../../../../data/Darkham/Investigators/Tyrant's-Enforcer-Front-Face.jpg";
import mentorsSkull from "../../../../../data/Darkham/Investigators/Mentor's-Skull-Front-Face.jpg";
import damnationsGift from "../../../../../data/Darkham/Investigators/Damnation's-Gift-Front-Face.jpg";
import osmondChains from "../../../../../data/Darkham/Investigators/Osmond-Chains-Front-Face.jpg";
import theHungeringBlade from "../../../../../data/Darkham/PlayerCards/Guardian/The-Hungering-Blade-Front-Face.jpg";
import bloodlust from "../../../../../data/Darkham/PlayerCards/Guardian/Bloodlust-Front-Face.jpg";
import overtime from "../../../../../data/Darkham/PlayerCards/Guardian/Overtime-Front-Face.jpg";
import overworked from "../../../../../data/Darkham/PlayerCards/Guardian/Overworked-Front-Face.jpg";
import partnerInCrime from "../../../../../data/Darkham/PlayerCards/Guardian/Partner-In-Crime-Front-Face.jpg";
import partnerInCrimeLevel3 from "../../../../../data/Darkham/PlayerCards/Guardian/Partner-In-Crime-3-Front-Face.jpg";
import forgottenMirrorUnidentified from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-unidentified-Front-Face.jpg";
import forgottenMirrorPillarOfStrength from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-pillar-of-strength-Front-Face.jpg";
import forgottenMirrorPoolsOfContemplation from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-pools-of-contemplation-Front-Face.jpg";
import forgottenMirrorPortOfCalm from "../../../../../data/Darkham/PlayerCards/Seeker/Forgotten-Mirror-port-of-calm-Front-Face.jpg";
import beyondSpaceAndTime from "../../../../../data/Darkham/PlayerCards/Seeker/Beyond-Space-and-Time-Front-Face.jpg";
import guidance from "../../../../../data/Darkham/PlayerCards/Seeker/Guidance-Front-Face.jpg";
import overthinkingIt from "../../../../../data/Darkham/PlayerCards/Seeker/Overthinking-It-Front-Face.jpg";
import celebrationDrinks from "../../../../../data/Darkham/PlayerCards/Rogue/Celebration-Drinks-Front-Face.jpg";
import hangover from "../../../../../data/Darkham/PlayerCards/Rogue/Hangover-Front-Face.jpg";
import henryWan from "../../../../../data/Darkham/PlayerCards/Rogue/Henry-Wan-Front-Face.jpg";
import moiraiShroud from "../../../../../data/Darkham/PlayerCards/Rogue/Moirai-Shroud-Front-Face.jpg";
import onARoll from "../../../../../data/Darkham/PlayerCards/Rogue/On-a-Roll-Front-Face.jpg";
import danceOfSarnath from "../../../../../data/Darkham/PlayerCards/Mystic/Dance-of-Sarnath-Front-Face.jpg";
import dealWithDevils from "../../../../../data/Darkham/PlayerCards/Mystic/Deal-with-Devils-Front-Face.jpg";
import devilCollector from "../../../../../data/Darkham/PlayerCards/Mystic/Devil-Collector-Front-Face.jpg";
import lifecycle from "../../../../../data/Darkham/PlayerCards/Mystic/Lifecycle-Front-Face.jpg";
import quantumFlux from "../../../../../data/Darkham/PlayerCards/Mystic/Quantum-Flux-Front-Face.jpg";
import fatesChild from "../../../../../data/Darkham/PlayerCards/Survivor/Fate's-Child-Front-Face.jpg";
import happierTimes from "../../../../../data/Darkham/PlayerCards/Survivor/Happier-Times-Front-Face.jpg";
import troublingMemories from "../../../../../data/Darkham/PlayerCards/Survivor/Troubling-Memories-Front-Face.jpg";
import infighting from "../../../../../data/Darkham/PlayerCards/Survivor/Infighting-Front-Face.jpg";
import luckyHorseshoe from "../../../../../data/Darkham/PlayerCards/Survivor/Lucky-Horseshoe-Front-Face.jpg";
import celestialAlignment from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Celestial-Alignment-Front-Face.jpg";
import astralAlignment from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Astral-Alignment-Front-Face.jpg";
import lunarAlignment from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Lunar-Alignment-Front-Face.jpg";
import solarAlignment from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Solar-Alignment-Front-Face.jpg";
import delusions from "../../../../../data/Darkham/PlayerCards/BasicWeaknesses/Delusions-Front-Face.jpg";
import "./CardImageGallery.scss";
import { ARKHAM_CARD_NAMES } from "../../../../shared/arkhamCardNames.js";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/Darkham/playerCardsSplash.jpg?preview";

// Wider than drawn: small card text is blurry at the exact width.
const INVESTIGATOR_SIZES = "(max-width: 659px) 100vw, (max-width: 1007px) 375px, 477px";
const CARD_SIZES = "(max-width: 659px) 49vw, (max-width: 1007px) 197px, 375px";

export default function CardImageGallery() {
    return (
        <>
            <PageHead
                title="Player Cards · Darkham Horror"
                description="The five new investigators and the other new player cards in Darkham Horror, a fan-made campaign for Arkham Horror: The Card Game."
                previewImage={previewImage}
            />
            <main className="darkham-card-image-gallery">
                <div className="background-image-container">
                    <ResponsiveImage image={darkhamSplash} alt="" className="background-image" />
                </div>
                <div className="container">
                    <h1>Player Cards</h1>
                    <h2>Investigators</h2>
                    <section className="investigators">
                        <div className="investigators-grid">
                            <CardImage
                                image={reynauldDeChatillon}
                                alt={ARKHAM_CARD_NAMES.reynauldDeChatillon}
                                sizes={INVESTIGATOR_SIZES}
                            />
                            <CardImage
                                image={reynauldDeChatillonBack}
                                alt={`${ARKHAM_CARD_NAMES.reynauldDeChatillon} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={theLongCrusade}
                                alt={ARKHAM_CARD_NAMES.theLongCrusade}
                                sizes={CARD_SIZES}
                            />
                            <CardImage
                                image={thirstForJustice}
                                alt={ARKHAM_CARD_NAMES.thirstForJustice}
                                sizes={CARD_SIZES}
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={audreyBourassa}
                                alt={ARKHAM_CARD_NAMES.audreyBourassa}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={audreyBourassaBack}
                                alt={`${ARKHAM_CARD_NAMES.audreyBourassa} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={shadowlace} alt={ARKHAM_CARD_NAMES.shadowlace} sizes={CARD_SIZES} lazy />
                            <CardImage
                                image={reclaimingTheFamilyName}
                                alt={ARKHAM_CARD_NAMES.reclaimingTheFamilyName}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={sarmentus}
                                alt={ARKHAM_CARD_NAMES.sarmentus}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={sarmentusBack}
                                alt={`${ARKHAM_CARD_NAMES.sarmentus} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage image={finale} alt={ARKHAM_CARD_NAMES.finale} sizes={CARD_SIZES} lazy />
                            <CardImage
                                image={tyrantsEnforcer}
                                alt={ARKHAM_CARD_NAMES.tyrantsEnforcer}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={abdulAlhazred}
                                alt={ARKHAM_CARD_NAMES.abdulAlhazred}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={abdulAlhazredBack}
                                alt={`${ARKHAM_CARD_NAMES.abdulAlhazred} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={mentorsSkull}
                                alt={ARKHAM_CARD_NAMES.mentorsSkull}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                        <div className="investigators-grid">
                            <CardImage
                                image={henryBigby}
                                alt={ARKHAM_CARD_NAMES.henryBigby}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={henryBigbyBack}
                                alt={`${ARKHAM_CARD_NAMES.henryBigby} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={beastWithin}
                                alt={ARKHAM_CARD_NAMES.beastWithin}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                            <CardImage
                                image={beastWithinBack}
                                alt={`${ARKHAM_CARD_NAMES.beastWithin} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                            />
                        </div>
                        <div className="card-grid">
                            <CardImage
                                image={damnationsGift}
                                alt={ARKHAM_CARD_NAMES.damnationsGift}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <CardImage
                                image={osmondChains}
                                alt={ARKHAM_CARD_NAMES.osmondChains}
                                sizes={CARD_SIZES}
                                lazy
                            />
                        </div>
                    </section>
                    <h2>Guardian</h2>
                    <section className="card-grid">
                        <CardImage
                            image={theHungeringBlade}
                            alt={ARKHAM_CARD_NAMES.theHungeringBlade}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage image={bloodlust} alt={ARKHAM_CARD_NAMES.bloodlust} sizes={CARD_SIZES} lazy />
                        <CardImage image={overtime} alt={ARKHAM_CARD_NAMES.overtime} sizes={CARD_SIZES} lazy />
                        <CardImage image={overworked} alt={ARKHAM_CARD_NAMES.overworked} sizes={CARD_SIZES} lazy />
                        <CardImage
                            image={partnerInCrime}
                            alt={ARKHAM_CARD_NAMES.partnerInCrime}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={partnerInCrimeLevel3}
                            alt={ARKHAM_CARD_NAMES.partnerInCrimeLevel3}
                            sizes={CARD_SIZES}
                            lazy
                        />
                    </section>
                    <h2>Seeker</h2>
                    <section className="card-grid">
                        <CardImage
                            image={forgottenMirrorUnidentified}
                            alt={ARKHAM_CARD_NAMES.forgottenMirrorUnidentified}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={forgottenMirrorPillarOfStrength}
                            alt={ARKHAM_CARD_NAMES.forgottenMirrorPillarOfStrength}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={forgottenMirrorPoolsOfContemplation}
                            alt={ARKHAM_CARD_NAMES.forgottenMirrorPoolsOfContemplation}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={forgottenMirrorPortOfCalm}
                            alt={ARKHAM_CARD_NAMES.forgottenMirrorPortOfCalm}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={beyondSpaceAndTime}
                            alt={ARKHAM_CARD_NAMES.beyondSpaceAndTime}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage image={guidance} alt={ARKHAM_CARD_NAMES.guidance} sizes={CARD_SIZES} lazy />
                        <CardImage
                            image={overthinkingIt}
                            alt={ARKHAM_CARD_NAMES.overthinkingIt}
                            sizes={CARD_SIZES}
                            lazy
                        />
                    </section>
                    <h2>Rogue</h2>
                    <section className="card-grid">
                        <CardImage
                            image={celebrationDrinks}
                            alt={ARKHAM_CARD_NAMES.celebrationDrinks}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage image={hangover} alt={ARKHAM_CARD_NAMES.hangover} sizes={CARD_SIZES} lazy />
                        <CardImage image={henryWan} alt={ARKHAM_CARD_NAMES.henryWan} sizes={CARD_SIZES} lazy />
                        <CardImage image={moiraiShroud} alt={ARKHAM_CARD_NAMES.moiraiShroud} sizes={CARD_SIZES} lazy />
                        <CardImage image={onARoll} alt={ARKHAM_CARD_NAMES.onARoll} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Mystic</h2>
                    <section className="card-grid">
                        <CardImage
                            image={danceOfSarnath}
                            alt={ARKHAM_CARD_NAMES.danceOfSarnath}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={dealWithDevils}
                            alt={ARKHAM_CARD_NAMES.dealWithDevils}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={devilCollector}
                            alt={ARKHAM_CARD_NAMES.devilCollector}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage image={lifecycle} alt={ARKHAM_CARD_NAMES.lifecycle} sizes={CARD_SIZES} lazy />
                        <CardImage image={quantumFlux} alt={ARKHAM_CARD_NAMES.quantumFlux} sizes={CARD_SIZES} lazy />
                    </section>
                    <h2>Survivor</h2>
                    <section className="card-grid">
                        <CardImage image={fatesChild} alt={ARKHAM_CARD_NAMES.fatesChild} sizes={CARD_SIZES} lazy />
                        <CardImage image={happierTimes} alt={ARKHAM_CARD_NAMES.happierTimes} sizes={CARD_SIZES} lazy />
                        <CardImage
                            image={troublingMemories}
                            alt={ARKHAM_CARD_NAMES.troublingMemories}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage image={infighting} alt={ARKHAM_CARD_NAMES.infighting} sizes={CARD_SIZES} lazy />
                        <CardImage
                            image={luckyHorseshoe}
                            alt={ARKHAM_CARD_NAMES.luckyHorseshoe}
                            sizes={CARD_SIZES}
                            lazy
                        />
                    </section>
                    <h2>Basic Weaknesses</h2>
                    <section className="card-grid">
                        <CardImage
                            image={celestialAlignment}
                            alt={ARKHAM_CARD_NAMES.celestialAlignment}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={astralAlignment}
                            alt={ARKHAM_CARD_NAMES.astralAlignment}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={lunarAlignment}
                            alt={ARKHAM_CARD_NAMES.lunarAlignment}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage
                            image={solarAlignment}
                            alt={ARKHAM_CARD_NAMES.solarAlignment}
                            sizes={CARD_SIZES}
                            lazy
                        />
                        <CardImage image={delusions} alt={ARKHAM_CARD_NAMES.delusions} sizes={CARD_SIZES} lazy />
                    </section>
                </div>
            </main>
        </>
    );
}
