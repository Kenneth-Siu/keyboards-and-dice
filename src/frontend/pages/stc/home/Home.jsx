import { useEffect, useState } from "react";
import { Link } from "react-router";
import stcMainSplash from "../../../../../data/stcMainSplash.jpg?backdrop";
import rulesFaqSplash from "../../../../../data/rulesFaqSplash.jpg?backdrop";
import downloadsSplash from "../../../../../data/downloadsSplash.jpg?backdrop";
import karnSplash from "../../../../../data/karnSplash.jpg?backdrop";
import "./Home.scss";
import CardImage from "../../../components/cardImages/CardImage.jsx";
import timeParadox from "../../../../../data/cardImages/Time Paradox.jpg";
import kushakResearchCouncil from "../../../../../data/cardImages/Kushak Research Council.jpg";
import shadowlightInfiltrator from "../../../../../data/cardImages/Shadowlight Infiltrator.jpg";
import acquisitorDelwani from "../../../../../data/cardImages/Acquisitor Delwani.jpg";
import { getRandomKarnFlavorText } from "./karnFlavorTexts.js";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/stcMainSplash.jpg?preview";

const CARD_SIZES = "240px";

export default function StcHome() {
    const [karnQuotation, setKarnQuotation] = useState();
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setKarnQuotation(getRandomKarnFlavorText());
    }, []);
    return (
        <>
            <PageHead
                title="Space the Convergence"
                description="A fan-made science-fiction expansion for Magic: The Gathering with 273 cards and four new mechanics, created especially for drafting."
                previewImage={previewImage}
            />
            <main className="stc-home-page">
                <section className="mechanics">
                    <ResponsiveImage image={stcMainSplash} alt="" className="background-image" />
                    <div className="content">
                        <h1>The Future is Now</h1>
                        <div className="two-column">
                            <div>
                                <p>
                                    Apply cutting-edge technological advances to your planeswalker duels. Command
                                    armies, discover alien secrets, and make backroom dealings in a futuristic vision of
                                    Earth.
                                </p>
                                <p>
                                    <em>Space the Convergence</em> is a science-fiction <em>Magic: the Gathering</em>{" "}
                                    expansion with 273 cards and four new mechanics, created especially for drafting.
                                </p>
                            </div>
                            <div>
                                <p>
                                    <Link to="/stc/card-image-gallery">ᐳ View the cards</Link>
                                </p>
                            </div>
                        </div>
                        <div className="mechanics-showcase">
                            <figure>
                                <CardImage image={timeParadox} alt="Time Paradox" sizes={CARD_SIZES} />
                                <figcaption>New Mechanic: Teleport</figcaption>
                            </figure>
                            <figure>
                                <CardImage
                                    image={kushakResearchCouncil}
                                    alt="Kushak Research Council"
                                    sizes={CARD_SIZES}
                                />
                                <figcaption>New Mechanic: Reconstitute</figcaption>
                            </figure>
                            <figure>
                                <CardImage
                                    image={shadowlightInfiltrator}
                                    alt="Shadowlight Infiltrator"
                                    sizes={CARD_SIZES}
                                    lazy
                                />
                                <figcaption>New Mechanic: Infiltrate</figcaption>
                            </figure>
                            <figure>
                                <CardImage image={acquisitorDelwani} alt="Acquisitor Delwani" sizes={CARD_SIZES} lazy />
                                <figcaption>New Mechanic: Arm</figcaption>
                            </figure>
                        </div>
                    </div>
                </section>
                <section className="faq">
                    <ResponsiveImage image={rulesFaqSplash} alt="" lazy className="background-image" />
                    <div className="content">
                        <h1>Rules FAQ</h1>
                        <p>Frequently asked rules questions about both the new mechanics and cards in the set.</p>
                        <p className="faq-link">
                            <Link to="/stc/faq">ᐳ Find out more</Link>
                        </p>
                    </div>
                </section>
                <section className="downloads">
                    <ResponsiveImage image={downloadsSplash} alt="" lazy className="background-image" />
                    <div className="content">
                        <h1>Downloads</h1>
                        <p>
                            Tools for playing online using <em>Cockatrice</em>, or for printing and proxying your own
                            cube.
                        </p>
                        <p className="downloads-link">
                            <Link to="/stc/downloads">ᐳ Go to downloads</Link>
                        </p>
                    </div>
                </section>
                <section className="karn">
                    <ResponsiveImage image={karnSplash} alt="" lazy className="background-image" />
                    <div className="content">
                        <p className="karn-quotation">{karnQuotation}</p>
                    </div>
                </section>
            </main>
        </>
    );
}
