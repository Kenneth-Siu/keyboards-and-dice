import { isInRange, semver } from "./npm.js";

export function getPinnedPackageName(pinKey) {
    return splitPinKey(pinKey).packageName;
}

function splitPinKey(pinKey) {
    const rangeSeparatorIndex = pinKey.lastIndexOf("@");
    return rangeSeparatorIndex > 0
        ? { packageName: pinKey.slice(0, rangeSeparatorIndex), range: pinKey.slice(rangeSeparatorIndex + 1) }
        : { packageName: pinKey, range: "*" };
}

export function removePinsOf(packageName, pins) {
    return Object.fromEntries(Object.entries(pins).filter(([pinKey]) => getPinnedPackageName(pinKey) !== packageName));
}

export function replacePins(packageJson, pins) {
    const changedPackageJson = { ...packageJson, overrides: Object.fromEntries(Object.entries(pins).sort()) };
    if (Object.keys(pins).length === 0) {
        delete changedPackageJson.overrides;
    }
    return changedPackageJson;
}

export function choosePins({ packageName, rangeInPackageJson, installedVersions, ...published }) {
    const pins = {};
    const reasons = [];
    for (const installedVersion of installedVersions) {
        const { faultyRange, pinnedVersion, reason } = choosePin(installedVersion, published);
        if (reason) {
            reasons.push(reason);
        } else if (faultyRange && rangeInPackageJson && semver.intersects(faultyRange, rangeInPackageJson)) {
            reasons.push(`it's fixed in ${pinnedVersion}, and package.json asks for ${rangeInPackageJson} itself`);
        } else if (faultyRange) {
            pins[`${packageName}@${faultyRange}`] = pinnedVersion;
        }
    }
    return { pins, reasons };
}

function choosePin(installedVersion, { publishDatesByVersion, faultyRanges, isDateOldEnough }) {
    const versions = Object.keys(publishDatesByVersion)
        .filter((version) => !semver.prerelease(version))
        .sort(semver.compare);
    const newerVersions = versions.filter((version) => semver.gt(version, installedVersion));
    const isVersionOldEnough = (version) => isDateOldEnough(publishDatesByVersion[version]);
    if (!faultyRanges.some((range) => isInRange(installedVersion, range))) {
        return {};
    }

    const fixableRanges = faultyRanges.filter((range) =>
        newerVersions.some((version) => !isInRange(version, range) && isVersionOldEnough(version)),
    );
    const hasFixableFault = (version) => fixableRanges.some((range) => isInRange(version, range));
    const firstFixed = newerVersions.find((version) => !hasFixableFault(version));
    const pinnedVersion =
        firstFixed &&
        newerVersions.findLast(
            (version) => isSameMinor(version, firstFixed) && !hasFixableFault(version) && isVersionOldEnough(version),
        );
    if (!hasFixableFault(installedVersion) || !pinnedVersion) {
        return { reason: explainNoPin(installedVersion, newerVersions, faultyRanges) };
    }
    return { faultyRange: getFaultyRange(versions, installedVersion, firstFixed, hasFixableFault), pinnedVersion };
}

function explainNoPin(installedVersion, newerVersions, faultyRanges) {
    const closestFixed = newerVersions.find((version) => !faultyRanges.some((range) => isInRange(version, range)));
    return closestFixed
        ? `the closest fixed version after ${installedVersion}, ${closestFixed}, is too new`
        : `no fixed version after ${installedVersion} has been published`;
}

function isSameMinor(first, second) {
    return semver.major(first) === semver.major(second) && semver.minor(first) === semver.minor(second);
}

function getFaultyRange(versions, installedVersion, firstFixed, hasFixableFault) {
    const lastSafeIndexBefore = versions.findLastIndex(
        (version) => semver.lt(version, installedVersion) && !hasFixableFault(version),
    );
    return lastSafeIndexBefore === -1 ? `<${firstFixed}` : `>=${versions[lastSafeIndexBefore + 1]} <${firstFixed}`;
}
