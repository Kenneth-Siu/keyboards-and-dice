import { SITE_NAME, SITE_ORIGIN } from "../../config.js";

export default function PageHead({ title, description, previewImage }) {
    const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
    return (
        <>
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={`${SITE_ORIGIN}${previewImage.src}`} />
            <meta property="og:image:width" content={previewImage.w} />
            <meta property="og:image:height" content={previewImage.h} />
            <meta name="twitter:card" content="summary_large_image" />
        </>
    );
}
