import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import {
    FAILED,
    OPEN_BY_HAND,
    WORKS,
    checkAddress,
    findAddresses,
    findCardPictureAddresses,
    findUniqueOutsideAddresses,
} from "./linkedAddresses.js";
import { SITE_ORIGIN } from "./src/config.js";

const PUBLISHED_FOLDER = "build/client";
const CHECKS_AT_ONCE = 8;

const addresses = findUniqueOutsideAddresses([...readPageAddresses(), ...readCockatriceAddresses()], SITE_ORIGIN);
console.log(`Checking ${addresses.length} addresses on other sites...`);
const checks = await checkAll(addresses);
printChecks("Failed", checks, FAILED);
printChecks("Open these yourself, because this command can't tell", checks, OPEN_BY_HAND);
console.log(`\n${checks.filter(({ verdict }) => verdict === WORKS).length} of ${checks.length} addresses work.`);
process.exitCode = checks.some(({ verdict }) => verdict === FAILED) ? 1 : 0;

function readPageAddresses() {
    return globSync("**/*.html", { cwd: PUBLISHED_FOLDER }).flatMap((htmlFile) =>
        findAddresses(readDocument(htmlFile, "text/html")),
    );
}

function readCockatriceAddresses() {
    return findCardPictureAddresses(readDocument("spaceTheConvergence.xml", "text/xml"));
}

function readDocument(file, contentType) {
    return new JSDOM(readFileSync(path.join(PUBLISHED_FOLDER, file), "utf8"), { contentType }).window.document;
}

async function checkAll(addresses) {
    const waitingAddresses = [...addresses];
    const checksByWorker = await Promise.all(
        Array.from({ length: CHECKS_AT_ONCE }, () => takeAndCheckAddresses(waitingAddresses)),
    );
    return checksByWorker.flat().sort((first, second) => first.address.localeCompare(second.address));
}

async function takeAndCheckAddresses(waitingAddresses) {
    const checks = [];
    while (waitingAddresses.length > 0) {
        const address = waitingAddresses.shift();
        checks.push({ address, ...(await checkAddress(address)) });
    }
    return checks;
}

function printChecks(heading, checks, verdictToPrint) {
    const matchingChecks = checks.filter(({ verdict }) => verdict === verdictToPrint);
    if (matchingChecks.length > 0) {
        console.log(`\n${heading}:`);
        matchingChecks.forEach(({ address, reason }) => console.log(`- ${address}\n  ${reason}`));
    }
}
