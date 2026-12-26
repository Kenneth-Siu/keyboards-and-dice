import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

const CLOUD_SESSION_CHROMIUM_PATH = "/opt/pw-browsers/chromium";

export default defineConfig({
    testDir: "browserTests",
    testMatch: "*.browser.js",
    outputDir: "build/browserTests",
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    use: {
        launchOptions: {
            executablePath: existsSync(CLOUD_SESSION_CHROMIUM_PATH) ? CLOUD_SESSION_CHROMIUM_PATH : undefined,
        },
    },
    projects: [
        { name: "phone", use: { viewport: { width: 390, height: 844 } } },
        { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    ],
});
