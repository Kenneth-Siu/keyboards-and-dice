import { useLocation, useMatches } from "react-router";

const REAL_SITE_ORIGIN = "https://www.keyboardsanddice.com";

export default function CanonicalLink() {
    const { pathname } = useLocation();
    const isUnknownAddress = useMatches().some(({ params }) => params["*"] !== undefined);
    if (isUnknownAddress) {
        return null;
    }
    const pathnameWithTrailingSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
    return <link rel="canonical" href={`${REAL_SITE_ORIGIN}${pathnameWithTrailingSlash}`} />;
}
