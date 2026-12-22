# Move the code to TypeScript

Turn the plain JavaScript into TypeScript with strict checking, so mistakes such as a misspelt field or a missing image are caught before the site is published.

## Acceptance criteria

- Every file under `src/`, and the card list in `data/rawCardList.js`, is TypeScript, with strict checking on. So are the build and test settings, where the tools allow it.
- The type check is one of the commands in "Checks" in the root `CLAUDE.md`, and the deploy runs it.
- No file turns type checking off, and nothing uses `any`.
- A card's rarity, colours and grade can only be ones that exist, so a typing mistake in the card list fails the check.
- The site looks and works the same as before.
- The Claude setup says the code is TypeScript: the naming rules in the `code-clarity` skill, and the correctness reviewer's note about plain JavaScript.
