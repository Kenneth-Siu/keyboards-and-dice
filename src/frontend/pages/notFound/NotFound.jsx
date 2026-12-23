import { Link } from "react-router";
import StcSymbol from "../../../../data/stcSymbol.svg";
import notFoundSplash from "../../../../data/notFoundSplash.jpg?backdrop";
import "./NotFound.scss";
import { SITE_NAME } from "../../../config.js";
import ResponsiveImage from "../../components/ResponsiveImage.jsx";

export default function NotFound() {
    return (
        <>
            <title>{`Page Not Found · ${SITE_NAME}`}</title>
            <main className="not-found-page">
                <ResponsiveImage image={notFoundSplash} alt="" className="background-image" />
                <div className="container">
                    <StcSymbol aria-hidden="true" />
                    <h1>Whoops! There's nothing here...</h1>
                    <Link to="/">ᐳ Back to safety</Link>
                </div>
            </main>
        </>
    );
}
