import { getPinnedPackageName, replacePins } from "./pins.js";

export function findProblems(before, after) {
    if (JSON.stringify(replacePins(before.packageJson, {})) !== JSON.stringify(replacePins(after.packageJson, {}))) {
        return ["it would change more in package.json than the pins"];
    }
    const knownFaultKeys = before.faults.map(getFaultKey);
    const newFaults = after.faults.filter((fault) => !knownFaultKeys.includes(getFaultKey(fault)));
    if (newFaults.length > 0) {
        return [...new Set(newFaults.map(({ packageName, version }) => `${packageName} ${version} would be faulty`))];
    }
    if (after.faults.length > before.faults.length) {
        return ["more faulty versions would be installed"];
    }
    if (after.faults.length === before.faults.length && countPins(after) >= countPins(before)) {
        return ["the faults would still be there"];
    }
    return [];
}

export function summarizeChanges(before, after) {
    const faultKeysLeft = after.faults.map(getFaultKey);
    const pinsBefore = before.packageJson.overrides ?? {};
    const pinsAfter = after.packageJson.overrides ?? {};
    return {
        faultsFixed: before.faults.filter((fault) => !faultKeysLeft.includes(getFaultKey(fault))),
        pinsAdded: listPinsMissingFrom(pinsBefore, pinsAfter),
        pinsTakenOut: listPinsMissingFrom(pinsAfter, pinsBefore),
        packageNamesOfKeptPins: Object.keys(pinsAfter)
            .filter((pinKey) => pinsBefore[pinKey] === pinsAfter[pinKey])
            .map(getPinnedPackageName),
    };
}

function getFaultKey({ packageName, url }) {
    return `${packageName} ${url}`;
}

function countPins({ packageJson }) {
    return Object.keys(packageJson.overrides ?? {}).length;
}

function listPinsMissingFrom(otherPins, pins) {
    return Object.entries(pins)
        .filter(([pinKey, version]) => otherPins[pinKey] !== version)
        .map(([pinKey, version]) => `${pinKey} to ${version}`);
}
