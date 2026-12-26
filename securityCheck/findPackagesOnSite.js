import { buildSiteAndFindPackagesOnIt } from "./siteSources.js";

const [workFolder, ...packageNames] = process.argv.slice(2);
if (packageNames.length === 0) {
    throw new Error("Usage: node securityCheck/findPackagesOnSite.js <work folder> <package>...");
}

const packageNamesOnSite = buildSiteAndFindPackagesOnIt(workFolder, packageNames);
for (const packageName of packageNames) {
    const isOnSite = packageNamesOnSite.includes(packageName);
    console.log(`${packageName}: ${isOnSite ? "on the published site" : "only used to build and test the site"}`);
}
