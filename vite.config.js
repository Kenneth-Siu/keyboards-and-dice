import { reactRouter } from "@react-router/dev/vite";
import svgr from "vite-plugin-svgr";
import { defineConfig } from "vitest/config";
import { SITE_PATH } from "./sitePath.js";

const isTestRun = Boolean(process.env.VITEST);

export default defineConfig({
    base: SITE_PATH,
    plugins: [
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
    ssr: {
        noExternal: ["react-lazy-load-image-component"],
        optimizeDeps: { include: ["react-lazy-load-image-component"] },
    },
    test: { environment: "jsdom", restoreMocks: true },
});
