import { describe, expect, it } from "vitest";
import { readNumberOfPlayers } from "./numberOfPlayers.js";

describe("readNumberOfPlayers", () => {
    it.each([
        ["", 4],
        ["?players=", 4],
        ["?players=1", 1],
        ["?players=2", 2],
        ["?players=3", 3],
        ["?players=4", 4],
        ["?players=abc", 4],
        ["?players=-1", 4],
        ["?players=1.5", 4],
        ["?players=0", 4],
        ["?players=5", 4],
    ])(
        "reads '%s' as %i players, counting anything but a whole number from one to four as four",
        (search, expected) => {
            expect(readNumberOfPlayers(search)).toBe(expected);
        },
    );
});
