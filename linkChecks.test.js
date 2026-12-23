import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    FAILED,
    OPEN_BY_HAND,
    WORKS,
    checkAddress,
    findAddresses,
    findCardPictureAddresses,
    keepOutsideAddresses,
} from "./linkChecks.js";

const PAGE_ADDRESS = "https://example.com/guide.pdf";
const STEAM_ADDRESS = "https://steamcommunity.com/sharedfiles/filedetails/?id=123";

afterEach(() => vi.unstubAllGlobals());

describe("findAddresses", () => {
    it("finds the addresses of links, pictures and every size of a picture", () => {
        const { document } = new JSDOM(
            `<a href="/about">About</a><img src="small.webp" srcset="small.webp 320w, large.webp 750w">`,
        ).window;

        expect(findAddresses(document)).toEqual(["/about", "small.webp", "small.webp", "large.webp"]);
    });
});

describe("findCardPictureAddresses", () => {
    it("finds the picture of each card, and skips the tags with no picture", () => {
        const { document } = new JSDOM(
            `<cards><set><name>STC</name></set><card><set picurl="https://example.com/Mech.jpg">STC</set></card></cards>`,
            { contentType: "text/xml" },
        ).window;

        expect(findCardPictureAddresses(document)).toEqual(["https://example.com/Mech.jpg"]);
    });
});

describe("keepOutsideAddresses", () => {
    it("keeps each web address on another site once, without the part after #", () => {
        const addresses = [
            "/stc",
            "https://site.test/about/",
            "mailto:someone@example.com",
            "https://example.com/rules#combat",
            "https://example.com/rules",
        ];

        expect(keepOutsideAddresses(addresses, "https://site.test")).toEqual(["https://example.com/rules"]);
    });
});

describe("checkAddress", () => {
    it.each([
        [200, WORKS],
        [404, FAILED],
        [500, FAILED],
        [403, OPEN_BY_HAND],
        [429, OPEN_BY_HAND],
        [999, OPEN_BY_HAND],
    ])("judges a page that answers with status %i as: %s", async (status, expectedVerdict) => {
        stubAnswers({ ok: status === 200, status }, { ok: status === 200, status });

        expect((await checkAddress(PAGE_ADDRESS)).verdict).toBe(expectedVerdict);
    });

    it.each([
        ["loses the connection", new TypeError("fetch failed")],
        ["has a server error", { ok: false, status: 503 }],
    ])("tries again when a site %s once", async (_problem, firstAnswer) => {
        stubAnswers(firstAnswer, { ok: true, status: 200 });

        expect((await checkAddress(PAGE_ADDRESS)).verdict).toBe(WORKS);
    });

    it("says why a site can't be reached", async () => {
        const error = new TypeError("fetch failed", { cause: new Error("getaddrinfo ENOTFOUND example.com") });
        stubAnswers(error, error);

        expect(await checkAddress(PAGE_ADDRESS)).toEqual({
            verdict: FAILED,
            reason: "fetch failed (getaddrinfo ENOTFOUND example.com)",
        });
    });

    it.each([
        ["public", { result: 1, banned: 0, visibility: 0 }, WORKS],
        ["missing", { result: 9 }, FAILED],
        ["banned", { result: 1, banned: 1, visibility: 0 }, FAILED],
        ["private", { result: 1, banned: 0, visibility: 2 }, FAILED],
    ])("asks Steam's item check about a workshop item that is %s", async (_state, item, expectedVerdict) => {
        stubAnswers({ ok: true, status: 200, json: async () => ({ response: { publishedfiledetails: [item] } }) });

        expect((await checkAddress(STEAM_ADDRESS)).verdict).toBe(expectedVerdict);
        const [checkedAddress, { body }] = fetch.mock.calls[0];
        expect(new URL(checkedAddress).hostname).toBe("api.steampowered.com");
        expect(body.get("publishedfileids[0]")).toBe("123");
    });

    it("leaves a workshop item to be opened by hand when Steam's item check doesn't answer properly", async () => {
        stubAnswers({ ok: false, status: 429 });

        expect((await checkAddress(STEAM_ADDRESS)).verdict).toBe(OPEN_BY_HAND);
    });

    it("leaves a Discord profile to be opened by hand, whatever Discord answers", async () => {
        stubAnswers({ ok: true, status: 200 });

        expect((await checkAddress("https://discordapp.com/users/123")).verdict).toBe(OPEN_BY_HAND);
    });
});

function stubAnswers(...answers) {
    const fetchStub = vi.fn();
    answers.forEach((answer) =>
        answer instanceof Error ? fetchStub.mockRejectedValueOnce(answer) : fetchStub.mockResolvedValueOnce(answer),
    );
    vi.stubGlobal("fetch", fetchStub);
}
