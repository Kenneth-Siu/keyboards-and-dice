import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("SITE_PATH", () => {
    beforeEach(() => vi.resetModules());

    afterEach(() => vi.unstubAllEnvs());

    it.each([
        [undefined, "/"],
        ["", "/"],
        ["/keyboards-and-dice/", "/keyboards-and-dice/"],
        ["/keyboards-and-dice", "/keyboards-and-dice/"],
    ])("always ends in a slash, when the setting is %j", async (setting, expectedSitePath) => {
        vi.stubEnv("SITE_PATH", setting);

        const { SITE_PATH } = await import("./sitePath.js");

        expect(SITE_PATH).toBe(expectedSitePath);
    });
});
