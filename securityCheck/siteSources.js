import path from "node:path";
import { readJson } from "./npm.js";
import { MAIN, listFilesInCopy, makeSealedCopy, runSealed } from "./siteCopy.js";

const BUILD_FOLDER = "build/with-source-maps";
const BUILT_SITE_FOLDER = `${BUILD_FOLDER}/client`;
const BUILD_COMMAND = ["env", `BUILD_DIRECTORY=${BUILD_FOLDER}`, "npx", "react-router", "build", "--sourcemapClient"];

export function buildSiteAndFindPackagesOnIt(workFolder, packageNames) {
    const mainCopy = makeSealedCopy(workFolder, MAIN);
    const { status, output } = runSealed(mainCopy, BUILD_COMMAND);
    if (status !== 0) {
        throw new Error(
            `The build with source maps gave exit status ${status}, so this can't tell what's on the site.\n${output}`,
        );
    }
    const sources = listFilesInCopy(mainCopy, BUILT_SITE_FOLDER)
        .filter((file) => file.endsWith(".map"))
        .flatMap((mapFile) => readJson(path.join(mainCopy, BUILT_SITE_FOLDER), mapFile).sources);
    if (sources.length === 0) {
        throw new Error(
            `The source maps in ${mainCopy} name 0 source files, so this can't tell what's on the site.\n${output}`,
        );
    }
    return packageNames.filter((packageName) =>
        sources.some((source) => source.includes(`node_modules/${packageName}/`)),
    );
}
