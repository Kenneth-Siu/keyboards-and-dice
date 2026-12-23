import "./Downloads.scss";
import twoaSplash from "../../../../../data/twoa/twoaSplash.jpg?backdrop";
import ResponsiveImage from "../../../components/ResponsiveImage.jsx";
import PageHead from "../../../components/PageHead.jsx";
import previewImage from "../../../../../data/twoa/downloadsSplash.jpg?preview";

export default function Downloads() {
    return (
        <>
            <PageHead
                title="Downloads · The Worlds of Android"
                description="How to play The Worlds of Android, a fan-made campaign for Arkham Horror: The Card Game, on Tabletop Simulator or with cards you print yourself."
                previewImage={previewImage}
            />
            <main className="twoa-downloads-page">
                <div className="background-image-container">
                    <ResponsiveImage image={twoaSplash} alt="" className="background-image" />
                </div>
                <div className="content">
                    <section>
                        <h1>Play on Tabletop Simulator</h1>
                        <p>
                            <em>The mod does not currently contain the investigators. They are coming soon!</em>
                        </p>
                        <p>
                            You should already have installed{" "}
                            <a href="https://www.tabletopsimulator.com/">
                                <em>Tabletop Simulator</em>
                            </a>{" "}
                            on Steam, and the <em>Arkham Super Complete Edition</em> mod (no longer available on{" "}
                            <em>Steam Workshop</em>).
                        </p>
                        <ol>
                            <li>
                                Subscribe to the mod{" "}
                                <a
                                    href="https://steamcommunity.com/sharedfiles/filedetails/?id=3444571431"
                                    target="_blank"
                                >
                                    from here
                                </a>
                                , and follow the instructions there.
                            </li>
                            <li>That's it. Enjoy!</li>
                        </ol>
                    </section>
                    <section>
                        <h1>Print and Play</h1>
                        <p>
                            You can also print out the campaign and play in person. The files are on GitHub, a site for
                            sharing files, and you don't need an account to download them.
                        </p>
                        <ol>
                            <li>
                                The campaign guide, in three parts:{" "}
                                <a
                                    href="https://raw.githubusercontent.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/main/campaign-guide/campaign_guide_0.pdf"
                                    target="_blank"
                                >
                                    part 1
                                </a>
                                ,{" "}
                                <a
                                    href="https://raw.githubusercontent.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/main/campaign-guide/campaign_guide_1.pdf"
                                    target="_blank"
                                >
                                    part 2
                                </a>{" "}
                                and{" "}
                                <a
                                    href="https://raw.githubusercontent.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/main/campaign-guide/campaign_guide_2.pdf"
                                    target="_blank"
                                >
                                    part 3
                                </a>
                                . Scale the pages to fit your paper. <em>(Warning! Each part is 60 to 85MB!)</em>
                            </li>
                            <li>
                                The mini cards, for the investigators and their cyber avatars:{" "}
                                <a
                                    href="https://raw.githubusercontent.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/main/minis/minis-bleed.pdf"
                                    target="_blank"
                                >
                                    with bleed
                                </a>{" "}
                                or{" "}
                                <a
                                    href="https://raw.githubusercontent.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/main/minis/minis-no-bleed.pdf"
                                    target="_blank"
                                >
                                    without bleed
                                </a>
                                . Both fit A4 and Letter.
                            </li>
                            <li>
                                The rest of the cards:{" "}
                                <a
                                    href="https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/tree/main/print-and-play-a4-bleed"
                                    target="_blank"
                                >
                                    with bleed for A4
                                </a>
                                ,{" "}
                                <a
                                    href="https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/tree/main/print-and-play-letter-bleed"
                                    target="_blank"
                                >
                                    with bleed for Letter
                                </a>{" "}
                                or{" "}
                                <a
                                    href="https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/tree/main/print-and-play-no-bleed"
                                    target="_blank"
                                >
                                    without bleed for either
                                </a>
                                . Each of these opens a list of PDFs: one or two for each scenario, one for each
                                encounter set they share, and one for the investigators. Click a PDF's name, then the
                                "Download raw file" button, a downward arrow.{" "}
                                <em>(Warning! They're big files, about 1GB for a full set!)</em>
                            </li>
                        </ol>
                        <blockquote>
                            <p>
                                "Bleed" is extra art around the edge of each card, so a cut that's slightly off doesn't
                                show. Without it there's less cutting to do, but you may see a sliver of the next card's
                                art.
                            </p>
                            <p>
                                Print all of the cards at "actual size", and center them on the page. The fronts and
                                backs then line up if you print double-sided.
                            </p>
                        </blockquote>
                    </section>
                </div>
            </main>
        </>
    );
}
