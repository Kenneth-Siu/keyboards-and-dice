import { Link } from "react-router";
import stcSplash from "../../../../data/stcMainSplash.jpg?backdrop";
import darkhamSplash from "../../../../data/Darkham/darkhamSplash.jpg?backdrop";
import twoaSplash from "../../../../data/twoa/twoaSplash.jpg?backdrop";
import aboutSplash from "../../../../data/aboutSplash.jpg?backdrop";
import theChronos from "../../../../data/cardImages/The Chronos.jpg";
import cruxOfSpaceTime from "../../../../data/cardImages/Crux of Space-Time.jpg";
import rangorIrregulars from "../../../../data/cardImages/Rangor Irregulars.jpg";
import shisukuSewerDweller from "../../../../data/cardImages/Shisuku Sewer-Dweller.jpg";
import brainMachineInterface from "../../../../data/twoa/BrainMachineInterface.jpg";
import cobra from "../../../../data/twoa/Cobra.jpg";
import edgeOfTheNetwork from "../../../../data/twoa/EdgeoftheNetwork.jpg";
import gabrielSantiago from "../../../../data/twoa/investigators/GabrielSantiago.jpg";
import reynauldDeChatillon from "../../../../data/Darkham/Investigators/Reynauld-de-Châtillon-Front-Face.jpg";
import dangersInTheDark from "../../../../data/Darkham/Dangers-in-the-Dark-Front-Face.jpg";
import theCollector from "../../../../data/Darkham/The-Collector-Front-Face.jpg";
import evilWithin from "../../../../data/Darkham/Evil-Within-Front-Face.jpg";
import ResponsiveImage from "../../components/ResponsiveImage.jsx";
import "./Home.scss";
import { ARKHAM_CARD_NAMES } from "../../../shared/arkhamCardNames.js";
import PageHead from "../../components/PageHead.jsx";
import previewImage from "../../../../data/keyboardsAndDiceSplash.jpg?preview";

const CARD_SIZES = "(max-width: 639px) 31vw, 197px";
const LANDSCAPE_CARD_SIZES = "(max-width: 639px) 43vw, 276px";

export default function Home() {
    return (
        <>
            <PageHead
                description="Three fan-made card game projects: a Magic: The Gathering set, and two campaigns for Arkham Horror: The Card Game."
                previewImage={previewImage}
            />
            <main className="home-page">
                <section className="stc">
                    <ResponsiveImage image={stcSplash} alt="" className="background-image" />
                    <div className="content">
                        <div className="headings">
                            <h1>Magic: The Gathering</h1>
                            <h2>
                                <Link to="/stc">Space the Convergence</Link>
                            </h2>
                        </div>
                        <div className="canvas mtg">
                            <ResponsiveImage
                                image={shisukuSewerDweller}
                                alt="Shisuku Sewer-Dweller"
                                sizes={CARD_SIZES}
                            />
                            <ResponsiveImage image={rangorIrregulars} alt="Rangor Irregulars" sizes={CARD_SIZES} />
                            <ResponsiveImage image={cruxOfSpaceTime} alt="Crux of Space-Time" sizes={CARD_SIZES} />
                            <ResponsiveImage image={theChronos} alt="The Chronos" sizes={CARD_SIZES} />
                        </div>
                        <div className="blurb">
                            <p>
                                What new powers and allies would planeswalkers bring to bear if they had access to
                                futuristic Earth technology?
                            </p>
                            <p>
                                <em>Space the Convergence</em> is a science-fiction <em>Magic: the Gathering</em>{" "}
                                fan-made expansion with 273 cards and four new mechanics, created especially for
                                drafting.
                            </p>
                            <p className="link">
                                <Link to="/stc">ᐳ Find out more</Link>
                            </p>
                        </div>
                    </div>
                </section>

                <section className="twoa">
                    <ResponsiveImage image={twoaSplash} alt="" className="background-image" />
                    <div className="content">
                        <div className="headings">
                            <h1>Arkham Horror: The Card Game</h1>
                            <h2>
                                <Link to="/twoa">The Worlds of Android</Link>
                            </h2>
                        </div>
                        <div className="canvas arkham">
                            <ResponsiveImage
                                image={edgeOfTheNetwork}
                                alt={ARKHAM_CARD_NAMES.edgeOfTheNetwork}
                                sizes={CARD_SIZES}
                            />
                            <ResponsiveImage image={cobra} alt={ARKHAM_CARD_NAMES.cobra} sizes={CARD_SIZES} />
                            <ResponsiveImage
                                image={brainMachineInterface}
                                alt={ARKHAM_CARD_NAMES.brainMachineInterface}
                                sizes={CARD_SIZES}
                            />
                            <ResponsiveImage
                                image={gabrielSantiago}
                                alt={ARKHAM_CARD_NAMES.gabrielSantiago}
                                sizes={LANDSCAPE_CARD_SIZES}
                                className="landscape"
                            />
                        </div>
                        <div className="blurb">
                            <p>
                                It is the future. The world changed. People did not. Something brews in cyberspace that
                                not even the corporations suspect...
                            </p>
                            <p>
                                <em>The Worlds of Android</em> is a fan-made expansion for{" "}
                                <em>Arkham Horror: The Card Game</em> themed around <em>Android: Netrunner</em>,
                                featuring 11 scenarios and 12 new investigators.
                            </p>
                            <p className="link">
                                <Link to="/twoa">ᐳ Find out more</Link>
                            </p>
                        </div>
                    </div>
                </section>

                <section className="darkham">
                    <ResponsiveImage image={darkhamSplash} alt="" lazy className="background-image" />
                    <div className="content">
                        <div className="headings">
                            <h1>Arkham Horror: The Card Game</h1>
                            <h2>
                                <Link to="/darkham">Darkham Horror</Link>
                            </h2>
                        </div>
                        <div className="canvas arkham">
                            <ResponsiveImage
                                image={evilWithin}
                                alt={ARKHAM_CARD_NAMES.evilWithin}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <ResponsiveImage
                                image={theCollector}
                                alt={ARKHAM_CARD_NAMES.theCollector}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <ResponsiveImage
                                image={dangersInTheDark}
                                alt={ARKHAM_CARD_NAMES.dangersInTheDark}
                                sizes={CARD_SIZES}
                                lazy
                            />
                            <ResponsiveImage
                                image={reynauldDeChatillon}
                                alt={ARKHAM_CARD_NAMES.reynauldDeChatillon}
                                sizes={LANDSCAPE_CARD_SIZES}
                                lazy
                                className="landscape"
                            />
                        </div>
                        <div className="blurb">
                            <p>
                                A curious letter from a long-lost ancestor reveals a dark mystery. What cosmic horrors
                                will you uncover in your investigation?
                            </p>
                            <p>
                                <em>Darkham Horror</em> is a fan-made expansion for{" "}
                                <em>Arkham Horror: The Card Game</em> themed around <em>Darkest Dungeon</em>, featuring
                                8 scenarios and new player cards.
                            </p>
                            <p className="link">
                                <Link to="/darkham">ᐳ Find out more</Link>
                            </p>
                        </div>
                    </div>
                </section>

                <section className="about">
                    <ResponsiveImage image={aboutSplash} alt="" lazy className="background-image" />
                    <div className="content">
                        <div className="headings">
                            <h2>
                                <Link to="/about">About me</Link>
                            </h2>
                        </div>
                        <div className="blurb">
                            <p>Hi! Welcome to my corner of the net.</p>
                            <p>By day, I work in tech.</p>
                            <p>
                                By night, I love games of all sorts — obviously! Why would I have made these silly
                                little things if I didn't?
                            </p>
                            <p className="link">
                                <Link to="/about">ᐳ More...</Link>
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
