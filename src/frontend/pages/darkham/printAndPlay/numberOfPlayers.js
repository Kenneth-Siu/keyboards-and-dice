const ALLOWED_NUMBERS_OF_PLAYERS = [1, 2, 3, 4];
export const DEFAULT_NUMBER_OF_PLAYERS = 4;

export function readNumberOfPlayers(search) {
    const numberOfPlayers = Number(new URLSearchParams(search).get("players"));
    return ALLOWED_NUMBERS_OF_PLAYERS.includes(numberOfPlayers) ? numberOfPlayers : DEFAULT_NUMBER_OF_PLAYERS;
}
