import { globSync } from "node:fs";
import path from "node:path";
import { readJson } from "./npm.js";
import { MAIN, checkCopyIsSealed, makeInstalledCopy, runSealed } from "./siteCopy.js";

const BUILD_FOLDER = "build/with-source-maps";
const BUILD_COMMAND = ["env", `BUILD_DIRECTORY=${BUILD_FOLDER}`, "npx", "react-router", "build", "--sourcemapClient"];

export function buildSiteAndFindPackagesOnIt(workFolder, packageNames) {
    const mainCopy = makeInstalledCopy(workFolder, MAIN);
    checkCopyIsSealed(mainCopy);
    const { status, output } = runSealed(mainCopy, BUILD_COMMAND);
    const builtSiteFolder = path.join(mainCopy, BUILD_FOLDER, "client");
    const sources = globSync("**/*.map", { cwd: builtSiteFolder }).flatMap(
        (mapFile) => readJson(builtSiteFolder, mapFile).sources,
    );
    if (status !== 0 || sources.length === 0) {
        throw new Error(
            `The build with source maps gave exit status ${status} and ${sources.length} source files, so this can't tell what's on the site.\n${output}`,
        );
    }
    return packageNames.filter((packageName) =>
        sources.some((source) => source.includes(`node_modules/${packageName}/`)),
    );
}
