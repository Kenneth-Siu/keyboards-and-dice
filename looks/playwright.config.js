import { defineConfig } from "@playwright/test";
import browserTestsConfig from "../playwright.config.js";

export default defineConfig(browserTestsConfig, {
    testDir: ".",
    testMatch: "*.looks.js",
    outputDir: "../build/looksTests",
    timeout: 120_000,
    expect: { timeout: 20_000 },
    use: { actionTimeout: 30_000 },
    workers: "100%",
    reporter: "line",
});
