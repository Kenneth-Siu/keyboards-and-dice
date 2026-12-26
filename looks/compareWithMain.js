import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { compareOnceMainMatchesItself, hasSameFiles, printDifferences } from "./siteDifferences.js";

const RESULTS_FOLDER = path.resolve("build/looks");
const CHANGED_SITE_FOLDER = path.resolve("build/client");
const PLAYWRIGHT_PROGRAM = path.resolve("node_modules/@playwright/test/cli.js");

rmSync(RESULTS_FOLDER, { recursive: true, force: true });
const temporaryFolder = mkdtempSync(path.join(tmpdir(), "looks-"));
const mainFolder = path.join(temporaryFolder, "main");
try {
    compareWithMain();
} finally {
    rmSync(temporaryFolder, { recursive: true, force: true });
}

function compareWithMain() {
    buildMainWithoutChanges();
    const mainSiteFolder = path.join(mainFolder, "build/client");
    if (hasSameFiles(mainSiteFolder, CHANGED_SITE_FOLDER)) {
        console.log("The built files are the same as main's, so every page looks the same.");
        return;
    }
    const main = { siteFolder: mainSiteFolder, looksFolder: takeLooks(mainSiteFolder, "main") };
    const mainAgain = { siteFolder: mainSiteFolder, looksFolder: takeLooks(mainSiteFolder, "main-again") };
    const changed = { siteFolder: CHANGED_SITE_FOLDER, looksFolder: takeLooks(CHANGED_SITE_FOLDER, "changed") };
    const comparison = compareOnceMainMatchesItself({ main, mainAgain, changed });
    const { differencesInMain, contentDifferences, lookDifferences } = comparison;
    if (differencesInMain.length > 0) {
        printDifferences("main doesn't match itself, so this can't say what your changes did:", differencesInMain);
        process.exitCode = 1;
        return;
    }
    printDifferences("What's on these pages or in these files differs from main:", contentDifferences);
    printDifferences("These look different from main:", lookDifferences);
    if (lookDifferences.length === 0) {
        console.log("No screenshot differs from main.");
        return;
    }
    const picturesFolder = path.join(RESULTS_FOLDER, "pictures");
    runNode("looks/drawDifferences.js", [
        main.looksFolder,
        changed.looksFolder,
        picturesFolder,
        ...lookDifferences.map(({ file }) => file),
    ]);
    console.log(`Before and after, side by side: ${picturesFolder}`);
}

function buildMainWithoutChanges() {
    mkdirSync(mainFolder);
    execFileSync("git", ["fetch", "--quiet", "origin", "main"]);
    // Newer commits on main would look like changes made here, so build main as this branch last took it in.
    const commit = execFileSync("git", ["merge-base", "HEAD", "FETCH_HEAD"], { encoding: "utf8" }).trim();
    const archiveFile = path.join(temporaryFolder, "main.tar");
    execFileSync("git", ["archive", "--output", archiveFile, commit]);
    execFileSync("tar", ["-xf", archiveFile], { cwd: mainFolder });
    for (const npmArguments of [["ci"], ["run", "build"]]) {
        runNode(process.env.npm_execpath, npmArguments, { cwd: mainFolder, stdio: "pipe" });
    }
}

function takeLooks(siteFolder, name) {
    const looksFolder = path.join(temporaryFolder, "looks", name);
    const { status } = spawnSync(
        process.execPath,
        [PLAYWRIGHT_PROGRAM, "test", "--config", "looks/playwright.config.js"],
        { stdio: "inherit", env: { ...process.env, PUBLISHED_FOLDER: siteFolder, LOOKS_FOLDER: looksFolder } },
    );
    if (status !== 0) {
        console.log(
            `Some pages of ${name} couldn't be taken, so they aren't compared properly. The errors above say which.`,
        );
        process.exitCode = 1;
    }
    return looksFolder;
}

function runNode(program, programArguments, options) {
    execFileSync(process.execPath, [program, ...programArguments], { stdio: "inherit", ...options });
}
