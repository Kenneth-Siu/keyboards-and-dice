---
name: code-clarity
description: "Rules for code that explains itself: names, function structure, comments, doc comments, error messages and dead code. Use before writing or editing any code — whenever you're about to name a variable, function, type, component, or file, structure or split a function, write any comment, doc comment, TODO, or test description. For CLAUDE.md files, READMEs and docs/, use docs-writing. Triggers on any code writing in any language, even one-line changes."
---

# Writing Clear Code

Apply these rules to whatever you're about to write, without narrating that you applied them. When you spot a violation of these rules in code you're reading, reviewing, or editing, raise it, however small. Nitpicks are welcome: small fixes make the code better.

**The rule everything below serves:** a reader should understand the code from names and structure alone. Comments are the fallback for what structure can't carry. Docs are the fallback for what code can't carry: that context goes in the folder's `CLAUDE.md` or in `docs/`, following the `docs-writing` skill. Reach for the fallbacks late, not first. With good names, most files need no comments at all.

## Naming in this repo

The examples below follow these:

- Functions, variables and parameters: `camelCase`. Constants shared across files: `UPPER_SNAKE_CASE`, as in `src/config.js`.
- React components: `PascalCase`, in a file named after the component: `CardImage` in `CardImage.js`. Other files are `camelCase`, such as `cardList.js`.
- The site is plain JavaScript until [the move to TypeScript](../../../docs/roadmap/m02-up-to-date/02-typescript.md), so a name is often the only thing that says what a value is.

## Naming variables: say what it is, shape included

- Name the contents. Where the shape could be ambiguous, put the shape in the name: `card` for a card object, `cardName` for the string, `cardId` for the id. The value turns up halfway through a function, far from where it was made, and the reader should know what it is just by looking.
- Put units on scalars: `timeoutMs`, `cardWidthMm`, `imageWidthPx`, `sizeBytes`. Most unit bugs are two correct numbers in different units.
- Booleans read as questions or assertions: `isLandscape`, `hasBackFace`, `shouldShowFilters`. Never negated names — `!isNotLoaded` is a puzzle.
- Collections are plural (`cards`), and say their structure when it matters (`cardsById` for a `Map` or record keyed by id).
- Name constants for their meaning, not their value: `const DEFAULT_PLAYER_COUNT = 4`. No magic numbers inline, and never `FOUR`.
- No generic names: `data`, `result`, `item`, `temp`, `value`, `obj`. Say what the thing is.
- Don't make a name longer than its concept needs where it lives. Each word should rule out something a reader could otherwise think, so a word that separates the thing from nothing that exists is noise. Inside a `cardFilters.js` module, `byColor` beats `filterCardListByCardColor`. And `cards` beats `allPublishedCards` when there are no unpublished ones.
- Match name length to scope, but never one character — that includes loop counters and callback parameters (`cards.map((card) => card.name)`, not `c => c.name`). Anything that lives more than a few lines, or crosses a function boundary, earns a full name.
- Abbreviate only when the abbreviation is more common than the word: `id`, `url`, `max`, `config`. Never invent one (`crdNm`).
- One word per concept across the codebase. If nearby code says `findX`, don't introduce `getX` or `lookUpX` for the same kind of operation. The codebase's existing vocabulary beats your taste.
- One concept per word, too. When a word in a name can mean two things and the code uses it both ways, make the names say which one, even if each use can be defended on its own. Example: `color` could mean the colour a card is, in `card.color`, or the colours a deck needs to hold it, in `card.colorIdentity`. A function called `filterByColor` should make clear which it uses. Raise this in review whenever you see it.

## Naming functions: say what it does

- A function name is a verb phrase (`filterCards`) or a question (`isCardShown`) — never a noun-ish state like `cardShown`, which could equally be an action, a check, or a field. Event handler props are the exception: they're named for what happened (`onFilterChange`), by convention.
- The name implies the output: `parsePlayerCount` returns a number of players, `findCardById` returns a card or `undefined`, `isValid` returns a boolean. If the return value would surprise someone reading only the call site, the name is wrong.
- Side effects appear in the name. Verbs like `save`, `send`, `add`, `remove`, `delete`, `cache` announce them. A name that sounds pure — `get...`, `is...`, `compute...`, `format...` — promises no side effects, so a `getImage` that can also make one is really `getOrCreateImage`. Prefer functions without side effects; when one must have them, choose a verb that owns them.
- Describe what it does, not what it's for: `findRareCards()`, not `getHomePageData()`. Caller-coupled names go stale the moment a second caller appears.
- Modules and classes are concrete nouns for the thing they model. A `Manager`, `Helper`, `Util`, or `Service` suffix usually means the real name hasn't been found yet — say what it actually does (`cardList`, not `cardManager`).
- No generic function names either: `handleClick`, `processData`, `helper`, `utils`. Name what it does. React's own hooks (`useEffect`, `useState`) keep their names, so keep an effect's body short and call named steps.
- Name a file after what it holds: the `Card` class lives in `Card.js`.

## Function structure: read like a short sentence

- Clear beats clever. A nested ternary, `?.` three deep, a long `.map().filter().reduce()` chain, or one expression that needs a comment to read should become named steps.
- Inline a variable that's assigned once and used on the next line, unless its name explains an expression that's hard to read.
- The ideal function body reads as a sentence, or a short list of named steps. When logic outgrows that, don't grow the function — extract the steps and keep an orchestrating function whose body _is_ the summary:

```js
export function prepareGallery(cards, filters) {
    const shownCards = filterByRarity(filterByColor(cards, filters.colors), filters.rarities);
    const cardsByGrade = groupByGrade(shownCards);
    return dropEmptyGroups(cardsByGrade);
}
```

The reader gets the whole story at the top and descends only into the step they care about.

- Keep each function at one level of detail. A body that mixes high-level steps with string-fiddling or index maths makes the reader zoom in and out; move the fiddling into a named function.
- Handle edge cases first with guard clauses, then write the main path flat and unindented:

```js
export function findGroupImages(group, playerCount) {
    if (group.isMissing) {
        return [];
    }
    if (group.isSharedByAllPlayers) {
        return group.images;
    }
    // main path, no nesting
}
```

Nesting deeper than about two levels means restructure: invert a condition, return early, or extract.

- There's no hard line count. The test is whether the whole function is understandable in one look — no scrolling, no holding intermediate state in your head. Extract when it isn't.
- Three parameters at most, and no bare boolean arguments: past three, take one object with named properties. For a flag, use an options object (`render({ compact: true })`), a named string, or two named functions — never `render(true)`.
- Order functions in a file callers-first: orchestrator at the top, its steps below, so the file reads top-down like a newspaper.

## Comments

### A comment must name the bug it stops

Write no comment unless it names a specific wrong edit a reader could make, and what goes wrong if they make it: "keep X as Y: Z refuses anything else", "this must run before A, or B reads stale data". If you can't say which edit the comment stops and what breaks, delete it, however true or interesting it is.

These don't meet the bar, so they never get a comment:

- what the code, a function or a value does or is for;
- how the layout or styling is arranged, or why it looks the way it does;
- where a value came from, or what it equals;
- why the code is shaped the way it is, when shaping it differently would still work.

A comment that names a real bug still has to pass both checks below. When in doubt, delete: a reader can re-derive intent from the code and the commit history, but can't un-read a stale or misleading comment.

1. **Nothing nearby already says it.** The reader already has the root `CLAUDE.md`, the folder's `CLAUDE.md`, and the names and shape of the surrounding code. Read them before keeping a comment. If any of them states the same constraint, or the reader would see it in 30 seconds, cut the comment.
2. **No tool already stops the bug.** If the wrong edit fails one of the checks in the root `CLAUDE.md`, drop the comment: the failure explains it. Keep a one-line comment only when the only check is slow or far away, such as printing a page. If the constraint has no test at all, write the test rather than the comment.

### Say it once, in the folder's notes

When the same comment would go in two or more files, write it once in that folder's `CLAUDE.md` instead, following the `docs-writing` skill, and leave the code bare. Don't copy a reason from one file's comment into another's.

### A WHAT-comment is a design signal, not a writing task

When you reach for a comment to explain _what_ code is or does, stop — the urge means the structure and names aren't carrying their meaning. Change the code, don't narrate it. Roughly in order of reach:

- **Rename** — when one identifier is mislabelled or ambiguous, or a comment explains how a function differs from a sibling. A name that understates the behaviour invites the comment: a `createX` that returns an existing one on conflict is really `getOrCreateX` — rename it and the comment goes.
- **Extract** — when a function does several things, or a comparison hides intent. Pull the expression into a named predicate (`card.color.length > 1` → `isMulticolor(card)`), or pull the steps out and leave an orchestrator.
- **Relocate / scope** — move a value next to its single user (a local in the one function that reads it), so it needs no explanation in the wider file. A number that carries meaning, such as a threshold or limit, goes in a named `const` in the module that owns that rule instead. Same for a _why_: the reasoning for a decision belongs at the call site that makes it, not on the generic helper it calls. A helper is caller-agnostic, so a comment there explaining why callers use it is misplaced.
- **Label inline** — when a comment maps or names the elements of a literal collection, drop a short label on each element (`63, // card width in mm`) instead of a prose block describing the whole mapping.
- **Simplify** — when the comment would explain _how_ a dense expression works, the expression is the problem. This is usually self-inflicted: you contorted the code to satisfy a lint rule, then reached for a comment to excuse it. Undo the contortion. If you avoided the plain form on a hunch it would break, _test the hunch_ before keeping the dense version — usually it's fine.

Only after restructuring, and only if it names the bug it stops, keep a short comment. The meaning lives in a name if it possibly can.

Beware the label "non-obvious math": real maths comments record a _why_ (why this formula, why this constant is safe), never a paraphrase of _how_ the operators combine. If the code isn't actually surprising, that label is a rationalisation for keeping noise.

### Disqualifiers

Strip any comment that does these, even one that names a bug:

- **References the current task, fix, callers, or what another file does** — "used by X", "and `Rankings` still hides ungraded cards", "added for the Y flow", "handles the case from issue #123", "switched from an array to a `Map`". Coupling notes go stale, and a story of the change means nothing to a reader who never saw the old version. Provenance belongs in the commit message, and in the PR description when there is one. Once the work is pushed, don't rewrite history to add it.
- **A constraint told as a change story** — "switched to millimetres because cards printed too small in pixels". Keep the constraint and drop the story: "sizes are in mm so a printed card fits a sleeve".
- **States what the code is for, what its structure already shows, or how a mechanism every reader here knows works** (`useEffect`'s cleanup, `async`/`await`) — a purpose or use clause ("for the gallery page", "for printing") belongs in the name as behaviour, not a comment; strip the clause and, if that leaves the name vague, rename it. And a note restating what the data or field names already say is noise — two fields `frontImage`/`backImage` already say a card has two sides. Delete it.
- **Restates the styling** — "dark purple", "half of the card's width". The value in the code already shows what it is. Delete it.
- **Justifies why a test or fixture exists** — "test card for the no-colour check", "reused test data". Fixture data stands on its own like every sibling entry, and a test carries its scenario in its description; neither needs a comment explaining why it's there.
- **Carries an issue or PR number.** The **only** exception is a `TODO` that defers work to a roadmap step, named by the step's slug without its number: `TODO(lighter-images): …` for `docs/roadmap/m02-up-to-date/03-lighter-images.md`. The slug survives the step being renumbered or getting its `x-` prefix, and searching `docs/roadmap/` finds it. Otherwise the number adds noise without context.
- **Runs long.** One short line is the default. No multi-paragraph doc comments or comment blocks unless the user explicitly asks. No investigation logs — those go in chat or the commit message. A rejected alternative stays only as one line with the reason, so nobody re-tries it.

Test descriptions follow the same rules. That's the string passed to `it('...')` or `test('...')`, plus the `describe` names around it: `it('shows only rare cards when the rare filter is on')` describes the behaviour, the assertions describe the rule, no issue number in the description, no "the reason we test this is…" comment above it. The `test-writing` skill gives the naming pattern.

### Doc comments

Code gets no `/** */` doc comments by default: names carry the meaning. A doc comment meets the same bar as any comment: it names the mistake a caller could make and what goes wrong. Never restate what the signature already declares: `@param cardId The card id.` is noise.

## Error and log messages

Write them for whoever debugs at 3am with no context: name what failed, include the values that distinguish causes (ids, field names, expected vs actual), and the next step when one is known. `console.error('invalid data')` is the `data2` of error handling.

```js
console.error(`Card ${card.cardId} (${card.name}) has an unknown grade: "${card.grade}"`);
```

## Dead code

Delete commented-out code, unused exports and functions, and "might need it later" branches. Version control remembers; the reader shouldn't have to. Delete unused imports. Drop an `else` after a `return`, and write `return x` rather than `if (x) return true; else return false;`.

## Leftover noise

Delete debugging `console.log` calls, emoji in user-facing or log strings, pop-ups for actions whose result is already visible on screen, and loading indicators on actions that finish in well under a second.
