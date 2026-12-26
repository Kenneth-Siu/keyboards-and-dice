import { semver } from "./npm.js";

const REGISTRY_ADDRESS = "https://registry.npmjs.org/";
const PACKAGES_FOLDER = "node_modules/";

export function listPackages({ packages }) {
    return Object.entries(packages)
        .filter(([packagePath]) => packagePath !== "")
        .map(([packagePath, entry]) => ({
            ...entry,
            packagePath,
            name: entry.name ?? packagePath.slice(packagePath.lastIndexOf(PACKAGES_FOLDER) + PACKAGES_FOLDER.length),
        }));
}

export function findChangedPackages(oldLock, newLock) {
    const oldPackages = listPackages(oldLock);
    const oldContents = new Set(oldPackages.map(describeContents));
    const changedPackages = new Map();
    for (const newPackage of listPackages(newLock)) {
        if (!oldContents.has(describeContents(newPackage))) {
            const previousPackage = findPreviousPackage(newPackage, oldPackages);
            changedPackages.set(describeContents(newPackage), { ...newPackage, previousPackage });
        }
    }
    return [...changedPackages.values()];
}

function describeContents({ name, version, resolved, integrity }) {
    return [name, version, resolved, integrity].join(" ");
}

function findPreviousPackage({ packagePath, name }, oldPackages) {
    const sameNamePackages = oldPackages.filter((oldPackage) => oldPackage.name === name);
    return (
        sameNamePackages.find((oldPackage) => oldPackage.packagePath === packagePath) ??
        sameNamePackages.sort((first, second) => semver.compare(second.version, first.version))[0]
    );
}

export function findRefusals(changedPackage, { isOldEnough }) {
    const { name, version, resolved, integrity, hasInstallScript, previousPackage } = changedPackage;
    const refusals = [];
    if (!resolved?.startsWith(`${REGISTRY_ADDRESS}${name}/-/`) || !integrity?.startsWith("sha512-")) {
        refusals.push("doesn't come from npm's registry");
    }
    if (hasInstallScript && !previousPackage?.hasInstallScript) {
        refusals.push("newly runs a script when it's installed");
    }
    if (!isOldEnough) {
        refusals.push("is too new, or its age can't be read");
    }
    return refusals.map((refusal) => `${name} ${version} ${refusal}`);
}
