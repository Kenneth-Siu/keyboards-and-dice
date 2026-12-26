// The security check decides what may merge with this file, next to the session's keys, so import only Node's own modules.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";

const BUILD_NAMED_FILE = /^assets\/.+-[\w-]{8}\.\w+$/;
const BUILD_NAMED_ADDRESS = /\/assets\/(?:[^"&<>]|&#x27;|&amp;)*?-[\w-]{8}\.\w+(?![\w.-])/g;
const CODE_FILE = /\.(js|css)$/;
// Skip only the exact tags the build writes: a tag that's skipped by mistake could merge without the owner seeing it.
const BUILT_SCRIPT = /^<script(?: id="\w+")?(?: type="module")?(?: async="")?(?: src="([^"]*)")?>/;
const BUILT_LINK = /^<link rel="(?:modulepreload|stylesheet)" href="([^"]*)"\/?>$/;
const ATTRIBUTES = `(?:"[^"]*"|'[^']*'|[^"'>])*`;
const HTML_PIECE = new RegExp(
    [
        "<!--[^]*?-->",
        `<script\\b${ATTRIBUTES}>[^]*?</script(?=[\\s/>])${ATTRIBUTES}>`,
        `<style\\b${ATTRIBUTES}>[^]*?</style(?=[\\s/>])${ATTRIBUTES}>`,
        `</?[a-z]${ATTRIBUTES}>`,
        "[^<]+",
        "<",
    ].join("|"),
    "gi",
);
const PDF_DATE = /\/(CreationDate|ModDate) \([^)]*\)/g;
const MAX_PIECES_SHOWN = 3;
const HASH_LENGTH_SHOWN = 12;

export function compareOnceMainMatchesItself({ main, mainAgain, changed }) {
    const differencesInMain = Object.values(findDifferences(main, mainAgain)).flat();
    if (differencesInMain.length > 0) {
        return { differencesInMain, contentDifferences: [], lookDifferences: [] };
    }
    return { differencesInMain, ...findDifferences(main, changed) };
}

export function printDifferences(heading, differences) {
    if (differences.length > 0) {
        console.log([heading, ...differences.map(({ file, change }) => `  ${file}: ${change}`)].join("\n"));
    }
}

export function findDifferences(before, after) {
    const readBeforePage = makePageReader(before.siteFolder);
    const readAfterPage = makePageReader(after.siteFolder);
    const comparePages = (beforeFile, afterFile) =>
        explainPageChange(readBeforePage(beforeFile), readAfterPage(afterFile));
    return {
        contentDifferences: [
            ...compareFiles([before.siteFolder, after.siteFolder], isPage, comparePages),
            ...compareFiles([before.siteFolder, after.siteFolder], isFixedNameNonPage, explainFileChange),
            ...compareBuildNamedContents(before.siteFolder, after.siteFolder),
            ...compareFiles([before.looksFolder, after.looksFolder], isPage, comparePages).map((difference) => ({
                ...difference,
                file: `${difference.file}, after its scripts ran`,
            })),
        ],
        lookDifferences: compareFiles([before.looksFolder, after.looksFolder], isScreenshotOrPdf, explainFileChange),
    };
}

export function hasSameFiles(beforeFolder, afterFolder) {
    return compareFiles([beforeFolder, afterFolder], () => true, explainFileChange).length === 0;
}

function isPage(file) {
    return file.endsWith(".html");
}

function isFixedNameNonPage(file) {
    return !isPage(file) && !BUILD_NAMED_FILE.test(file);
}

function isScreenshotOrPdf(file) {
    return !isPage(file);
}

function compareFiles([beforeFolder, afterFolder], shouldCompare, explainChange) {
    const beforeFiles = listFiles(beforeFolder).filter(shouldCompare);
    const afterFiles = listFiles(afterFolder).filter(shouldCompare);
    return [...new Set([...beforeFiles, ...afterFiles])].sort().flatMap((file) => {
        if (!afterFiles.includes(file)) {
            return [{ file, change: "removed" }];
        }
        if (!beforeFiles.includes(file)) {
            return [{ file, change: "added" }];
        }
        const change = explainChange(path.join(beforeFolder, file), path.join(afterFolder, file));
        return change ? [{ file, change }] : [];
    });
}

function listFiles(folder) {
    const files = readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((entry) => !entry.isDirectory())
        .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"));
    if (files.length === 0) {
        throw new Error(`${folder} has no files in it, so there's nothing to compare.`);
    }
    return files;
}

function explainFileChange(beforeFile, afterFile) {
    return readWithoutPdfDates(beforeFile).equals(readWithoutPdfDates(afterFile)) ? undefined : "changed";
}

export function readWithoutPdfDates(file) {
    const contents = readFileSync(file);
    return file.endsWith(".pdf") ? Buffer.from(contents.toString("latin1").replace(PDF_DATE, ""), "latin1") : contents;
}

function compareBuildNamedContents(beforeFolder, afterFolder) {
    const beforeFilesByContents = mapFilesByContents(beforeFolder);
    const afterFilesByContents = mapFilesByContents(afterFolder);
    return [
        ...[...beforeFilesByContents]
            .filter(([contents]) => !afterFilesByContents.has(contents))
            .map(([, file]) => ({ file, change: "removed" })),
        ...[...afterFilesByContents]
            .filter(([contents]) => !beforeFilesByContents.has(contents))
            .map(([, file]) => ({ file, change: "added" })),
    ];
}

function mapFilesByContents(siteFolder) {
    const files = listFiles(siteFolder).filter((file) => BUILD_NAMED_FILE.test(file) && !CODE_FILE.test(file));
    return new Map(files.map((file) => [hashWithExtension(path.join(siteFolder, file)), file]));
}

function hashWithExtension(file) {
    return `${createHash("sha256").update(readFileSync(file)).digest("hex")}${path.extname(file)}`;
}

function makePageReader(siteFolder) {
    const labelsByAddress = new Map(
        listFiles(siteFolder)
            .filter((file) => BUILD_NAMED_FILE.test(file))
            .map((file) => [encodeURI(`/${file}`), `[file ${hashWithExtension(path.join(siteFolder, file))}]`]),
    );
    const replaceWithContentsLabel = (address) =>
        labelsByAddress.get(address.replaceAll("&#x27;", "'").replaceAll("&amp;", "&")) ?? address;
    return (pageFile) =>
        readFileSync(pageFile, "utf8")
            .match(HTML_PIECE)
            .filter((piece) => !isBuiltCode(piece))
            .map((piece) => piece.replace(BUILD_NAMED_ADDRESS, replaceWithContentsLabel));
}

function isBuiltCode(piece) {
    const builtTag = piece.match(BUILT_SCRIPT) ?? piece.match(BUILT_LINK);
    const address = builtTag?.[1];
    return Boolean(builtTag) && (address === undefined || isBuiltCodeAddress(address));
}

function isBuiltCodeAddress(address) {
    return BUILD_NAMED_FILE.test(address.slice(1)) && CODE_FILE.test(address);
}

function explainPageChange(beforePieces, afterPieces) {
    if (isDeepStrictEqual(beforePieces, afterPieces)) {
        return undefined;
    }
    const removedPieces = beforePieces.filter((piece) => !afterPieces.includes(piece));
    const addedPieces = afterPieces.filter((piece) => !beforePieces.includes(piece));
    if (removedPieces.length === 0 && addedPieces.length === 0) {
        return "changed: the same pieces in another order or number";
    }
    return `changed:${formatPieces("before", removedPieces)}${formatPieces("after", addedPieces)}`;
}

function formatPieces(label, pieces) {
    const hiddenCount = pieces.length - MAX_PIECES_SHOWN;
    return [
        ...pieces.slice(0, MAX_PIECES_SHOWN).map((piece) => `\n    ${label}: ${shortenHashes(piece)}`),
        ...(hiddenCount > 0 ? [`\n    ${label}: and ${hiddenCount} more`] : []),
    ].join("");
}

function shortenHashes(piece) {
    return piece.replace(/\[file (\w+)/g, (_match, hash) => `[file ${hash.slice(0, HASH_LENGTH_SHOWN)}`);
}
