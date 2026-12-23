import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    FAILED,
    OPEN_BY_HAND,
    WORKS,
    checkAddress,
    findAddresses,
    findCardPictureAddresses,
    findUniqueOutsideAddresses,
} from "./linkedAddresses.js";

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

describe("findUniqueOutsideAddresses", () => {
    it("keeps each web address on another site once, without the part after #", () => {
        const addresses = [
            "/stc",
            "https://site.test/about/",
            "mailto:someone@example.com",
            "https://example.com/rules#combat",
            "https://example.com/rules",
        ];

        expect(findUniqueOutsideAddresses(addresses, "https://site.test")).toEqual(["https://example.com/rules"]);
    });
});

describe("checkAddress", () => {
    it.each([
        [200, WORKS],
        [404, FAILED],
        [500, FAILED],
        [401, OPEN_BY_HAND],
        [403, OPEN_BY_HAND],
        [429, OPEN_BY_HAND],
        [999, OPEN_BY_HAND],
    ])("judges a page that answers with status %i as: %s", async (status, expectedVerdict) => {
        stubFetchAnswer({ ok: status === 200, status });

        expect((await checkAddress(PAGE_ADDRESS)).verdict).toBe(expectedVerdict);
    });

    it.each([
        [
            "its name isn't found",
            new Error("getaddrinfo ENOTFOUND example.com"),
            "fetch failed (getaddrinfo ENOTFOUND example.com)",
        ],
        [
            "all its servers refuse",
            Object.assign(new AggregateError([]), { code: "ECONNREFUSED" }),
            "fetch failed (ECONNREFUSED)",
        ],
    ])("says why a site can't be reached when %s", async (_problem, cause, reason) => {
        stubFetchAnswer(new TypeError("fetch failed", { cause }));

        expect(await checkAddress(PAGE_ADDRESS)).toEqual({ verdict: FAILED, reason });
    });

    it("says when a site never answers", async () => {
        stubFetchAnswer(new Error("The operation was aborted due to timeout"));

        expect(await checkAddress(PAGE_ADDRESS)).toEqual({
            verdict: FAILED,
            reason: "The operation was aborted due to timeout",
        });
        expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    });

    it.each([
        ["public", WORKS, undefined, { result: 1, banned: 0, visibility: 0 }],
        ["missing", FAILED, "Steam can't find this item, with result 9", { result: 9 }],
        ["banned", FAILED, "Steam has banned this item", { result: 1, banned: 1, visibility: 0 }],
        ["private", FAILED, "this Steam item isn't public", { result: 1, banned: 0, visibility: 2 }],
    ])(
        "judges a %s workshop item by asking Steam's item check, not by its page, as: %s",
        async (_state, verdict, reason, itemDetails) => {
            stubFetchAnswer({
                ok: true,
                status: 200,
                json: async () => ({ response: { publishedfiledetails: [itemDetails] } }),
            });

            expect(await checkAddress(STEAM_ADDRESS)).toEqual({ verdict, reason });
            const [checkedAddress, { method, body }] = fetch.mock.calls[0];
            expect(checkedAddress).toBe("https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/");
            expect(method).toBe("POST");
            expect(Object.fromEntries(body)).toEqual({ itemcount: "1", "publishedfileids[0]": "123" });
        },
    );

    it.each([
        ["refuses", "Steam's item check answered with status 429", { ok: false, status: 429 }],
        ["can't be reached", "Steam's item check didn't work: fetch failed", new TypeError("fetch failed")],
        [
            "doesn't answer in JSON",
            "Steam's item check didn't work: bad JSON",
            { ok: true, status: 200, json: () => Promise.reject(new SyntaxError("bad JSON")) },
        ],
    ])("leaves a workshop item to be opened by hand when Steam's item check %s", async (_problem, reason, answer) => {
        stubFetchAnswer(answer);

        expect(await checkAddress(STEAM_ADDRESS)).toEqual({ verdict: OPEN_BY_HAND, reason });
    });

    it.each([
        "https://discordapp.com/users/123",
        "https://discord.com/users/123",
        "https://www.linkedin.com/in/someone/",
        "https://linkedin.com/in/someone/",
    ])("leaves %s to be opened by hand, whatever the site answers", async (address) => {
        stubFetchAnswer({ ok: true, status: 200 });

        expect((await checkAddress(address)).verdict).toBe(OPEN_BY_HAND);
    });
});

function stubFetchAnswer(answer) {
    const fetchStub = vi.fn();
    if (answer instanceof Error) {
        fetchStub.mockRejectedValue(answer);
    } else {
        fetchStub.mockResolvedValue(answer);
    }
    vi.stubGlobal("fetch", fetchStub);
}
