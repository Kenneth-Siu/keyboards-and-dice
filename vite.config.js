import { reactRouter } from "@react-router/dev/vite";
import { imagetools } from "vite-imagetools";
import svgr from "vite-plugin-svgr";
import { defineConfig } from "vitest/config";
import { SITE_PATH } from "./sitePath.js";

const IMAGE_WIDTHS_PX = [320, 375, 525, 750, 1050];
const BACKDROP_WIDTH_PX = 640;
const PREVIEW_WIDTH_PX = 1200;
const IMAGE_QUALITY = 85;

const isTestRun = Boolean(process.env.VITEST);

export default defineConfig({
    base: SITE_PATH,
    plugins: [
        imagetools({ exclude: "**/*?url", defaultDirectives: getImageDirectives }),
        svgr({
            include: "**/*.svg",
            svgrOptions: {
                plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
                // Without convertStyleToAttrs, the colours inside an SVG file override the ones in our style sheets.
                // Without prefixIds, two SVGs on one page that use the same id share the first one's colours.
                svgoConfig: { plugins: ["convertStyleToAttrs", "preset-default", "prefixIds"] },
            },
        }),
        !isTestRun && reactRouter(),
    ],
    test: { environment: "jsdom", restoreMocks: true },
});

function getImageDirectives({ searchParams }) {
    return new URLSearchParams({ as: "img", quality: IMAGE_QUALITY, ...getFormatAndWidths(searchParams) });
}

function getFormatAndWidths(searchParams) {
    if (searchParams.has("preview")) {
        return { format: "jpg", w: PREVIEW_WIDTH_PX };
    }
    return { format: "webp", w: searchParams.has("backdrop") ? BACKDROP_WIDTH_PX : IMAGE_WIDTHS_PX.join(";") };
}
