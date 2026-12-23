import darkhamSplash from "../../../../data/Darkham/darkhamSplash.jpg?backdrop";
import downloadsSplash from "../../../../data/Darkham/downloadsSplash.jpg?backdrop";
import playerCardsSplash from "../../../../data/Darkham/playerCardsSplash.jpg?backdrop";
import abdulAlhazredFront from "../../../../data/Darkham/Abdul-Alhazred-Front-Face.jpg";
import abdulAlhazredBack from "../../../../data/Darkham/Abdul-Alhazred-Back-Face.jpg";
import theCollector from "../../../../data/Darkham/The-Collector-Front-Face.jpg";
import collected0 from "../../../../data/Darkham/Collected-98-Front-Face.jpg";
import collected1 from "../../../../data/Darkham/Collected-99-Front-Face.jpg";
import collected2 from "../../../../data/Darkham/Collected-Front-Face.jpg";
import dangersInTheDark from "../../../../data/Darkham/Dangers-in-the-Dark-Front-Face.jpg";
import pressuresOfTheDark from "../../../../data/Darkham/Pressures-of-the-Dark-Front-Face.jpg";
import mentorsSkull from "../../../../data/Darkham/Mentor's-Skull-Front-Face.jpg";
import boxCover from "../../../../data/Darkham/BoxCover.jpg";
import boxTop from "../../../../data/Darkham/BoxTop.jpg";
import boxSide from "../../../../data/Darkham/BoxSide.jpg";
import "./Darkham.scss";
import { ARKHAM_CARD_NAMES } from "../../../shared/arkhamCardNames.js";
import { Link } from "react-router";
import ResponsiveImage from "../../components/ResponsiveImage.jsx";
import PageHead from "../../components/PageHead.jsx";
import previewImage from "../../../../data/Darkham/darkhamSplash.jpg?preview";

const BOX_SIZES = "(max-width: 639px) 65vw, (max-width: 1007px) 418px, 341px";
const ENCOUNTER_CARD_SIZES = "(max-width: 639px) 31vw, (max-width: 1007px) 197px, 272px";
const INVESTIGATOR_SIZES = "(max-width: 639px) 48vw, (max-width: 1007px) 309px, 426px";
const MENTORS_SKULL_SIZES = "(max-width: 639px) 35vw, (max-width: 1007px) 220px, 304px";

export default function Darkham() {
    return (
        <>
            <PageHead
                title="Darkham Horror"
                description="A fan-made campaign for Arkham Horror: The Card Game, based on Darkest Dungeon, with 8 scenarios and new player cards."
                previewImage={previewImage}
            />
            <main className="darkham-page">
                <section className="overview">
                    <ResponsiveImage image={darkhamSplash} alt="" className="background-image" />
                    <div className="container">
                        <h1>The Evil Within</h1>
                        <div className="box-div">
                            <div className="box-side-blurb">
                                <p>
                                    In rural France, a small seaside hamlet slumbers under the long shadow of a clifftop
                                    manor. Despite the town's small stature, it has a venerable and sorrowful history,
                                    riddled with pacts and secrets, for the ancient estate that overlooks it was built
                                    with an unnamable purpose. What will you find beneath the manor?
                                </p>
                            </div>
                            <div className="box-canvas">
                                <div className="box-elements">
                                    <ResponsiveImage
                                        image={boxCover}
                                        alt="Box cover for Darkham Horror"
                                        sizes={BOX_SIZES}
                                        className="box-cover"
                                    />
                                    <ResponsiveImage image={boxTop} alt="" sizes={BOX_SIZES} className="box-top" />
                                    <ResponsiveImage image={boxSide} alt="" className="box-side" />
                                </div>
                            </div>
                        </div>

                        <p>
                            <em>Darkham Horror</em> is a custom campaign for <em>Arkham Horror: The Card Game</em> for
                            one to four players, based upon the setting of <em>Darkest Dungeon</em>.
                        </p>
                        <p>
                            In this campaign, the lead investigator has inherited a manor from their long-missing
                            ancestor, and the players take the role of a group of investigators looking into the
                            mysteries that surround it. With both new encounter cards and new player cards, what ancient
                            plans will you uncover?
                        </p>
                    </div>
                </section>
                <section className="downloads">
                    <ResponsiveImage image={downloadsSplash} alt="" lazy className="background-image" />
                    <div className="container">
                        <h1>Campaign Expansion</h1>
                        <p>
                            As soon as you step foot inside, the darkness closes in on you, suffocating and oppressive.
                            Every creak and whistle from the dilapidated rooms could be a monstrous inhabitant stalking
                            you... or perhaps it's just all in your mind?
                        </p>
                        <div className="canvas encounters">
                            <ResponsiveImage
                                image={collected2}
                                alt={ARKHAM_CARD_NAMES.collected}
                                sizes={ENCOUNTER_CARD_SIZES}
                                lazy
                                className="card collected-2"
                            />
                            <ResponsiveImage
                                image={collected1}
                                alt={ARKHAM_CARD_NAMES.collected}
                                sizes={ENCOUNTER_CARD_SIZES}
                                lazy
                                className="card collected-1"
                            />
                            <ResponsiveImage
                                image={collected0}
                                alt={ARKHAM_CARD_NAMES.collected}
                                sizes={ENCOUNTER_CARD_SIZES}
                                lazy
                                className="card collected-0"
                            />
                            <ResponsiveImage
                                image={theCollector}
                                alt={ARKHAM_CARD_NAMES.theCollector}
                                sizes={ENCOUNTER_CARD_SIZES}
                                lazy
                                className="card the-collector"
                            />
                            <ResponsiveImage
                                image={pressuresOfTheDark}
                                alt={ARKHAM_CARD_NAMES.pressuresOfTheDark}
                                sizes={ENCOUNTER_CARD_SIZES}
                                lazy
                                className="card pressures-of-the-dark"
                            />
                            <ResponsiveImage
                                image={dangersInTheDark}
                                alt={ARKHAM_CARD_NAMES.dangersInTheDark}
                                sizes={ENCOUNTER_CARD_SIZES}
                                lazy
                                className="card dangers-in-the-dark"
                            />
                        </div>
                        <p>
                            While delving into the dungeons, you will be fighting against the encroaching darkness with
                            your limited, fading light. Although there surely cannot be many living beings left in the
                            dungeons, there are still many dangers that lurk in the dark, from The Collector and their
                            “collection” to the ravenous sufferers of the Crimson Curse. But not all threats lurk in the
                            physical world...
                        </p>
                        <p className="link">
                            <Link to="/darkham/downloads">ᐳ Go to download</Link>
                        </p>
                    </div>
                </section>
                <section className="player-cards">
                    <ResponsiveImage image={playerCardsSplash} alt="" lazy className="background-image" />
                    <div className="container">
                        <h1>Investigator Expansion</h1>
                        <p>
                            Just as the inhabitants of the manor sought power from unlikely places, you can grasp at
                            greatness with your own hands. New player cards introduce a host of powerful effects that
                            add a weakness to your deck as part of its cost, though perhaps you might find a way to take
                            advantage of your weaknesses. You might say that strength and weakness are really two sides
                            of the same coin.
                        </p>
                        <div className="canvas player-cards">
                            <ResponsiveImage
                                image={abdulAlhazredBack}
                                alt={`${ARKHAM_CARD_NAMES.abdulAlhazred} (back)`}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                                className="card landscape abdul-alhazred-back"
                            />
                            <ResponsiveImage
                                image={mentorsSkull}
                                alt={ARKHAM_CARD_NAMES.mentorsSkull}
                                sizes={MENTORS_SKULL_SIZES}
                                lazy
                                className="card mentors-skull"
                            />
                            <ResponsiveImage
                                image={abdulAlhazredFront}
                                alt={ARKHAM_CARD_NAMES.abdulAlhazred}
                                sizes={INVESTIGATOR_SIZES}
                                lazy
                                className="card landscape abdul-alhazred"
                            />
                        </div>
                        <p>
                            Abdul Alhazred, the author of the original Necronomicon, is one of the five new
                            investigators and toys with eldritch power in new ways. He is able to find any whatever
                            spell or ritual he needs at a moment's notice, but also has to draw a weakness to do so.
                            Additionally, his dabbling in the eldritch has widened the possible spells and rituals he
                            can add to his deck, but delving too deep means he has to add extra basic weaknesses too.
                            With his unparalleled access to a variety of magic, he will be a potent addition to any
                            group of investigators, and the price is surely worth it...
                        </p>
                        <p className="link">
                            <Link to="/darkham/player-cards">ᐳ View the player cards</Link>
                        </p>
                    </div>
                </section>
            </main>
        </>
    );
}
