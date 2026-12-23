import { useLocation, useMatches } from "react-router";
import { SITE_ORIGIN } from "../../config.js";

export default function CanonicalLink() {
    const { pathname } = useLocation();
    const isUnknownAddress = useMatches().some(({ params }) => params["*"] !== undefined);
    if (isUnknownAddress) {
        return null;
    }
    const pathnameWithTrailingSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
    return <link rel="canonical" href={`${SITE_ORIGIN}${pathnameWithTrailingSlash}`} />;
}
