const TIMEOUT_MS = 30_000;
const STEAM_ITEM_FOUND = 1;
const STEAM_ITEM_PUBLIC = 0;
const REFUSAL_STATUSES = [401, 403, 429, 999];

export const WORKS = "works";
export const FAILED = "failed";
export const OPEN_BY_HAND = "open by hand";

export function findAddresses(document) {
    const linkedAddresses = [...document.querySelectorAll("[href], [src]")].map(
        (element) => element.getAttribute("href") ?? element.getAttribute("src"),
    );
    const srcsetAddresses = [...document.querySelectorAll("[srcset]")].flatMap((element) =>
        element
            .getAttribute("srcset")
            .split(", ")
            .map((candidate) => candidate.split(" ")[0]),
    );
    return [...linkedAddresses, ...srcsetAddresses];
}

export function findCardPictureAddresses(cockatriceDocument) {
    return [...cockatriceDocument.querySelectorAll("[picurl]")].map((element) => element.getAttribute("picurl"));
}

export function keepOutsideAddresses(addresses, siteOrigin) {
    const outsideUrls = addresses
        .map((address) => new URL(address, siteOrigin))
        .filter(({ protocol, origin }) => protocol.startsWith("http") && origin !== siteOrigin);
    outsideUrls.forEach((url) => (url.hash = ""));
    return [...new Set(outsideUrls.map(String))].sort();
}

export async function checkAddress(address) {
    const { hostname, pathname, searchParams } = new URL(address);
    if (hostname === "steamcommunity.com" && pathname.includes("/filedetails")) {
        return checkSteamItem(searchParams.get("id"));
    }
    if (/^(www\.)?discord(app)?\.com$/.test(hostname) && pathname.startsWith("/users/")) {
        return { verdict: OPEN_BY_HAND, reason: "Discord gives the same answer for people who don't exist" };
    }
    return checkPage(address);
}

async function checkPage(address) {
    try {
        const response = await fetchWithRetry(address);
        await response.body?.cancel();
        return judgeStatus(response);
    } catch (error) {
        return { verdict: FAILED, reason: describeError(error) };
    }
}

function judgeStatus({ ok, status }) {
    if (ok) {
        return { verdict: WORKS };
    }
    if (REFUSAL_STATUSES.includes(status)) {
        return { verdict: OPEN_BY_HAND, reason: `the site refused an automatic check, with status ${status}` };
    }
    return { verdict: FAILED, reason: `status ${status}` };
}

// A Steam page can't be judged by its text: every one contains a hidden notice saying the item was removed.
async function checkSteamItem(itemId) {
    try {
        const response = await fetchWithRetry(
            "https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/",
            { method: "POST", body: new URLSearchParams({ itemcount: 1, "publishedfileids[0]": itemId }) },
        );
        if (!response.ok) {
            return { verdict: OPEN_BY_HAND, reason: `Steam's item check answered with status ${response.status}` };
        }
        const [item] = (await response.json()).response.publishedfiledetails;
        return judgeSteamItem(item);
    } catch (error) {
        return { verdict: OPEN_BY_HAND, reason: `Steam's item check didn't work: ${describeError(error)}` };
    }
}

function judgeSteamItem({ result, banned, visibility }) {
    if (result !== STEAM_ITEM_FOUND) {
        return { verdict: FAILED, reason: `Steam can't find this item, with result ${result}` };
    }
    if (banned) {
        return { verdict: FAILED, reason: "Steam has banned this item" };
    }
    if (visibility !== STEAM_ITEM_PUBLIC) {
        return { verdict: FAILED, reason: "this Steam item isn't public" };
    }
    return { verdict: WORKS };
}

async function fetchWithRetry(address, options) {
    try {
        const response = await fetchWithTimeout(address, options);
        if (response.status < 500) {
            return response;
        }
        await response.body?.cancel();
    } catch {
        // The second try below reports the error if it happens again.
    }
    return fetchWithTimeout(address, options);
}

function fetchWithTimeout(address, options) {
    return fetch(address, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

function describeError({ message, cause }) {
    return cause ? `${message} (${cause.message})` : message;
}
