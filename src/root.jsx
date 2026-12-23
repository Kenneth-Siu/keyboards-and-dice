import { Links, Outlet, Scripts } from "react-router";
import CanonicalLink from "./frontend/components/CanonicalLink.jsx";
import ScrollToTop from "./frontend/components/ScrollToTop.js";
import "./cssreset.css";
import "./root.scss";

export default function Root() {
    return (
        <html lang="en">
            <head>
                <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
                <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
                <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
                <link rel="manifest" href="/site.webmanifest" />
                <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#5bbad5" />
                <meta name="msapplication-TileColor" content="#da532c" />
                <meta name="theme-color" content="#ffffff" />
                <CanonicalLink />
                <Links />
            </head>
            <body>
                <ScrollToTop />
                <Outlet />
                <Scripts />
            </body>
        </html>
    );
}
