import { Link } from "react-router";
import keyboardsAndDiceSplash from "../../../../data/keyboardsAndDiceSplash.jpg?backdrop";
import KndLogo from "../../../../data/kndLogo.svg";
import "./MainNavBar.scss";
import ResponsiveImage from "../ResponsiveImage.jsx";

export default function MainNavBar({ currentSection }) {
    return (
        <nav className="main-nav-bar" aria-label="Main">
            <ResponsiveImage image={keyboardsAndDiceSplash} alt="" className="background-image" />
            <ul>
                <li className="home">
                    <Link to="/">
                        <KndLogo aria-hidden="true" /> Keyboards &amp; Dice
                    </Link>
                </li>
                <SectionLink section="stc" name="Space the Convergence" currentSection={currentSection} />
                <SectionLink section="twoa" name="Worlds of Android" currentSection={currentSection} />
                <SectionLink section="darkham" name="Darkham Horror" currentSection={currentSection} />
                <SectionLink section="about" name="About" currentSection={currentSection} />
            </ul>
        </nav>
    );
}

function SectionLink({ section, name, currentSection }) {
    const isCurrentSection = section === currentSection;
    return (
        <li className={section}>
            <Link
                to={`/${section}`}
                className={isCurrentSection ? "is-current-page" : undefined}
                aria-current={isCurrentSection ? "page" : undefined}
            >
                <span>{name}</span>
            </Link>
        </li>
    );
}
