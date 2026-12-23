# claude/m02-accessibility · 2026-12-23

Scope: uncommitted

## 5. Should every one of the 11 filter buttons be tested, or are the two in the new test enough?

**Context:** On `/stc/card-image-gallery` and `/stc/rankings`, a visitor filters 273 cards with 11 buttons: seven for color and four for rarity. Each button shows only a symbol. A screen reader depends on the button's name, such as "Red cards", to say what it does.

**Before this change:** The buttons had no names, and no test clicked any of them.

**What this change does:** It gives each button a name and says whether it's on. A new test on both pages clicks "Blue cards" and "Mythic cards", then checks which cards show and which buttons are on.

**Issue:** The finding is real. In a copy of the work, I made three mistakes in the gallery, one at a time. All 50 passing page tests still passed each time:
- I swapped the names of the red and green buttons.
- I swapped the names of the common and rare buttons.
- I made the red button turn on the green filter.

The code is right today. The gap matters when someone edits a button later, because a screen reader user would get the wrong cards and nothing would warn us.

**Call:** fix

**Kind:** engineering

**Proposed:** Do this together with finding 10, which moves the filters into one shared file. Then all 11 buttons can be checked by a fast test of one plain function, with no page to render.
- Add `src/frontend/components/CardFilters.test.jsx`, with an `it.each` over the 11 names. It passes about seven small made-up cards to `filterCards` and lists by hand which ones each name should show. In a made-up card, `color` is a string such as `"W"`, `"WU"` or `""`, as in the real data.
- Add two cases for the logic that moves: no filters on shows every card, and two colors on shows cards of either color.
- Keep the new page test as it is. It checks that the buttons are connected on both pages, and that a color and a rarity combine.
- Don't test that each symbol matches its name. A wrong symbol can be seen by eye.

A visitor sees no difference. If finding 10 is left for later, add an `it.each` over the 11 names to `src/pages.test.jsx`, run on both pages, because each page would still have its own copy to get wrong.

**Why:** The test rules want few page tests, but they also say where these cases belong. When a change touches logic inside a page component, "as the card filters do today", that logic moves into a plain function and is tested there. So the rules support testing every button, just not by rendering a page each time. An `it.each` makes each extra button one line.

**Found while deciding:**
- `test-writing` skill — most cases belong in unit tests, and the card filters are its own example of logic to move out and test — `.claude/skills/test-writing/SKILL.md:60`
- `test-writing` skill — page tests are for a control that isn't connected to its logic, should be few, and shouldn't repeat every branch — `.claude/skills/test-writing/SKILL.md:61`
- Accessibility step — the color and rarity buttons must say what they are and whether they're on — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md`
- Trial in a copy outside the repo, 2026-12-23 — the three mistakes above passed today's page tests. With finding 10's shared file and the 11-case test, swapping red and green names failed two tests, and so did swapping common and rare. I didn't try the two extra logic cases — `src/pages.test.jsx:128`
- Archive — an earlier run proposed the sentence about moving the filters, and another added a page test for a gallery behaviour nothing covered. Both were auto-accepted, so they don't show the user's own view — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 26; `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 14
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history. The branch has no PR.

**Agent confidence:** 80 — the test rules name this logic directly. The user could think two buttons are enough if they'd rather keep the tests small.

**From:** tests, High, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 6. Should a test check the color names a screen reader hears on the archetypes page?

**Context:** `/stc/archetypes` lists ten styles of play, such as "Blink". Each row shows two mana symbols for its colors. The colors aren't written next to the symbols, so a screen reader user relies on the symbols' names.

**Before this change:** The symbols had no names, so a screen reader got nothing from them.

**What this change does:** It marks all 20 symbols as pictures and gives each one a color name. No test checks this.

**Issue:** The finding is real. In a copy, I removed every name from the 20 symbols, and all the page and build tests still passed. The "names every picture" test looks only at `<img>` elements, and these are SVG drawings placed straight in the page. The accessibility checker only complains about an SVG that is marked as a picture and has no name. The root `CLAUDE.md` now says `npm test` checks that images have names, which isn't true for these.

**Call:** fix

**Kind:** engineering

**Proposed:** Do this together with finding 11. Add one short `it.each` to `src/pages.test.jsx`, with three rows that cover all five colors:
- Blink: White, Blue
- Artifact Sacrifice: Black, Red
- Flash: Green, Blue

Each case opens `/stc/archetypes`, finds the row by its heading, and checks the names of the pictures in it. Don't list all ten rows. After finding 11, a row's symbols and names come from the same place, so a wrong color on one row would also show the wrong symbol, which can be seen by eye. A visitor sees no difference.

**Why:** The test rules allow skipping trivial, low-risk code. A single label would qualify, but losing these names breaks one of the step's criteria, and nobody looking at the page would notice. A check of three rows catches that and costs about ten lines. A copy of the whole table would mostly repeat the code.

**Found while deciding:**
- Accessibility step — every image has alternative text — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md`
- Root `CLAUDE.md`, in this change — says `npm test` checks that images and symbol buttons have names — `CLAUDE.md`, "The site has to work with a keyboard and a screen reader"
- The existing check — it reads `document.images`, which leaves out SVGs — `src/build.test.js`, "names every picture in…"
- `test-writing` skill — what can be skipped, and that skipping depends on how likely and how bad a break is — `.claude/skills/test-writing/SKILL.md:45-47`
- Trial in a copy outside the repo, 2026-12-23 — with all 20 names removed, all 240 passing page and build tests still passed. With finding 11's change and the new test, removing the names failed all three cases, and swapping the names "Black" and "Red" failed one
- Archive — an earlier run left a card lookup untested because an ordinary mistake there already failed other tests. That isn't so here. It was auto-accepted, so it doesn't show the user's own view — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 15
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, backlog, git history. The branch has no PR.

**Agent confidence:** 75 — the gap is proven and the test is small. The user may see fixed labels as too trivial to test.

**From:** tests, High, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 7. Should the accessibility step's lines about what was missing before be reworded now that this change adds those things, or stay as a record of the starting point?

**Context:** Visitors never see this. `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md` is the plan for this work. The change builds it, but the step keeps its unfinished name because link previews can only be checked after merging. So someone will open the file again to do that check.

**Before this change:** The step said the page language and the home screen name "are blank today", that no page has a description, and that no image has alternative text. All of that was true.

**What this change does:** It adds all of those things. In the step it only marks the link preview criterion **After merging**, and leaves the "today" lines alone.

**Issue:** The lines are now false, in a file that still looks like the next job. The person doing the follow-up check could think the work was never built.

**Call:** fix

**Kind:** engineering

**Proposed:** Put the two lines in the past tense and leave the rest of the step alone.
- Last acceptance criterion: "The pages say they're in English, and the site has a name when someone adds it to their phone's home screen. Both were blank before this step."
- First bullet under "Additional information": "Before this step, every page had a title, but none had a description, and no image on the site had alternative text."

The starting point stays on record, and nothing in the file is false.

**Why:** The docs rules say that when a change makes a doc wrong, the doc is fixed in the same change. The roadmap rules say to keep the plan accurate, and call only the changelog a record. The lighter images step does still have old "today" lines, but it's marked finished, so nobody opens it as work to do. This one stays open. I'd reword rather than delete, because the lines explain why the step exists.

**Found while deciding:**
- Docs rule — update a doc in the same change that makes it wrong — `.claude/skills/docs-writing/SKILL.md:69`
- Roadmap rules — keep the folder accurate so code and plan don't drift apart. The changelog is "a record, not a rule" — `docs/roadmap/CLAUDE.md`, first paragraph and "Changelog"
- Roadmap rules — the first `m` folder's first unmarked file is the next step, "which may only need its final checks" — `docs/roadmap/CLAUDE.md`, "Marking work done"
- The false lines — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md:15`, and the first bullet of "Additional information"
- Pointing the other way: the finished lighter images step still says pages "load all their images at once today" — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:19`
- Past call to put an outdated note in a finished step into the past tense. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 27
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, PR (none for this branch yet), git history (the step was written in PR 1 and not changed since)

**Agent confidence:** 80 — two written rules support it. If the user sees step files as fixed records of the starting point, they'd leave it.

**From:** docs, High, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 8. Should the picture of a location's unrevealed side be called "<name> (back)" or by the title printed on it, such as "Unexplored Room", and how should the 14 files that don't follow the naming pattern be handled?

**Context:** `/darkham/print-and-play-scenario` shows every scenario card to print. A screen reader reads each picture's alternative text. The pictures are on another website, so `src/shared/darkhamCardName.js` works out each name from the picture's file name. Many locations are two-sided: one side shows before players enter, the other after. Both sides are printed one after the other.

**Before this change:** No card on the print pages had alternative text.

**What this change does:** Every card gets a name. Files with `-Back-Face` in their name get "(back)", such as "Abbey (back)". Other locations keep their unrevealed side in a file such as `Abattoir-Front-Face (2).jpg`. The code treats that as a second copy, so both sides are called "Abattoir".

**Issue:** It's real, and this change introduces it. I downloaded all 812 pictures and compared them. 76 of them are unrevealed sides that get the front's name: 62 end in exactly `-Front-Face (2)`, and 14 don't. They show only "Unexplored Room", "Bookshelves" or "Shifting Landscape". The reviewer's 14 are all correct.

The reviewer also counted the four `TheShadowText` pictures. Those already say "The Shadow (back)", which is right under the rule below, so they need no change.

**Call:** fix

**Kind:** product

**Proposed:** Call all 76 "<name> (back)", such as "Abattoir (back)" and "Service Corridor (back)". A screen reader then says "Abattoir (back)", then "Abattoir".

Five of the 14 have a number in brackets straight after `-Front-Face`, as in `-Front-Face (3) - Copy`. That number always means the unrevealed side, so one rule covers them and the 62. A number after `- Copy` doesn't mean that. The other nine have to be listed.

This version of `src/shared/darkhamCardName.js` settles findings 8, 9, 18 and 22 together:

```js
const NAMES_THE_FILE_DOES_NOT_SPELL_OUT = {
    "Brigand-12-Pounder": "Brigand 12-Pounder",
    "Cut-off-the-head...": '"Cut off the head..."',
    "Deal-with-Devils": 'Deal with "Devils"',
    "Devil-Collector": '"Devil" Collector',
    "Partner-In-Crime-3": "Partner In Crime, level 3",
    "Rubble-Filled-Corridor": "Rubble-Filled Corridor",
    "Self-Doubt": "Self-Doubt",
    TheShadowEnemy: "The Shadow",
    TheShadowText: "The Shadow",
};

const BACKS_THE_FILE_DOES_NOT_MARK = [
    "Archways1",
    "Crown-Pedestal0",
    "Crown-Pedestal2",
    "Orb-Reliquary0",
    "Orb-Reliquary2",
    "Service-Corridor0",
    "Service-Corridor2",
    "Service-Corridor-Front-Face - Copy (1)",
    "Service-Corridor-Front-Face - Copy (4)",
    "TheShadowText",
];

export function getDarkhamCardName(imageAddress) {
    const fileName = imageAddress.split("/").at(-1).replace(".jpg", "");
    const cardFileName = fileName.replace(/^(?:token |\d+x |\d)/, "");
    const token = fileName.startsWith("token ") ? " token" : "";
    const back = isBack(cardFileName) ? " (back)" : "";
    return `${readPrintedName(cardFileName)}${token}${back}`;
}

function isBack(cardFileName) {
    return (
        /-Back-Face|-token-back|-Front-Face \(\d\)/.test(cardFileName) ||
        BACKS_THE_FILE_DOES_NOT_MARK.includes(cardFileName)
    );
}

function readPrintedName(cardFileName) {
    const hyphenatedName = removeVariantMark(removeSideAndCopyNumber(cardFileName));
    return NAMES_THE_FILE_DOES_NOT_SPELL_OUT[hyphenatedName] ?? separateSubtitle(hyphenatedName.replaceAll("-", " "));
}

function removeSideAndCopyNumber(cardFileName) {
    return cardFileName.replace(/(?:-Front-Face|-Back-Face|-token).*$/, "");
}

function removeVariantMark(hyphenatedName) {
    return hyphenatedName.replace(/(?<!-)\d$|-[a-z]$/, "");
}

function separateSubtitle(name) {
    return name.replace(/ ([a-z][^A-Z]*)$/, (_match, subtitle) => `, ${capitalizeTitle(subtitle)}`);
}

function capitalizeTitle(title) {
    return title.replace(/\b(?!(?:a|by|for|of)\b)[a-z]/g, (letter) => letter.toUpperCase());
}
```

Changes to `src/shared/darkhamCardName.test.js`:

- Correct the `Service-Corridor-Front-Face (2) - Copy` case to "Service Corridor (back)".
- Add these cases:
  - `Service-Corridor-Front-Face - Copy (1)`: "Service Corridor (back)"
  - `Service-Corridor-Front-Face - Copy (2)`: "Service Corridor"
  - `Abattoir-Front-Face (2)`: "Abattoir (back)"
  - `Orb-Reliquary2`: "Orb Reliquary (back)", beside the existing `Orb-Reliquary3` case, which is a front
- Add this test, which fails if any location's sides are mixed up:

```js
it.each(Object.keys(cardList).filter((groupName) => /Double$|Shadows$|Tokens$/.test(groupName)))(
    "finds a back for every front in %s",
    (groupName) => {
        const { startIndex, endIndex } = cardList[groupName];
        const names = cardList.cardImages.slice(startIndex, endIndex).map(getDarkhamCardName);

        const backs = names.filter((name) => name.endsWith(" (back)"));
        const fronts = names.filter((name) => !name.endsWith(" (back)"));
        expect(backs.sort()).toEqual(fronts.map((name) => `${name} (back)`).sort());
    },
);
```

I ran the new file and all the test changes in these four blocks in a copy outside the repo. Tests, lint and format check pass there. With the old file, 17 of those tests fail.

**Why:** The owner's own file names already call this side the back. `Abbey-Back-Face`, `Hamlet-Back-Face` and `Rift-Back-Face` are all unrevealed sides. The other files missed that label only because many locations share one picture.

"(back)" is also what this change says when the back has a different title. The back of "Escape the Dungeons" is titled "Brush with Death" and is called "Escape the Dungeons (back)". The printed title alone would give 60 pictures the same name, "Unexplored Room", and wouldn't say which card each belongs to. Someone printing two-sided cards needs to know that.

The step asks for "a card's name", which could also mean the printed title. Choosing "(back)" is my reading.

**Found while deciding:**
- Unrevealed sides, compared as files on 2026-12-23 — 76 pictures are unrevealed sides, exact copies of six pictures. With the version above, all 76 say "(back)", no revealed side does, and every two-sided group has one back per front — [example](https://kenneth-siu.github.io/darkham-horror-card-images/Scenarios/3BlindLeadingTheBlind/DoubleSided/01x%20Abattoir-Front-Face%20(2).jpg)
- A numbered file — `Archways1` shows "Unexplored Room" — [picture](https://kenneth-siu.github.io/darkham-horror-card-images/Scenarios/6SummoningCourage/DoubleSided/01x%20Archways1.jpg)
- The owner's naming — the unrevealed Abbey is `Abbey-Back-Face` — `src/shared/darkhamCardList.js:346`, added in [commit 4c3893b](https://github.com/Kenneth-Siu/keyboards-and-dice/commit/4c3893b6b024fae9ae2f252aa79f7f9fdf3e35fe), 2022-03-31
- The roadmap step — each picture needs "a card's name" — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md:10`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (no calls by the user yet), the roadmap changelog. There's no pull request for this branch yet.

**Agent confidence:** 85 — the owner's file names support "(back)", but nobody has said which they'd like read out. Wanting the printed title would change it to something like "Unexplored Room (back of Abattoir)".

**From:** correctness, Medium, confidence 100

**User's call:** auto-accepted

**Learned:** no

## 9. Should all the hand-written Arkham Horror card names move into one shared list now, or should this change only make the names that differ agree?

**Context:** Darkham Horror's player cards are on two pages. `/darkham/player-cards` shows them as a gallery, and `/darkham/print-and-play-player` shows them for printing. The gallery's names are typed next to each picture in the page's code. The print page's names come from the file names of pictures on another website.

**Before this change:** Neither page had names for its pictures, so there was nothing to disagree.

**What this change does:** It types the names into the galleries and home pages, and adds the function that reads names for the print pages.

**Issue:** It's real, and this change introduces it. Seven cards have a different name on each page: `Deal with "Devils"`, `"Devil" Collector`, "Partner In Crime, level 3" and the four Forgotten Mirror cards. The pictures show that the gallery is right each time.

The Darkham Horror names on `/` and `/darkham` match the new print page names. I found no conflict in The Worlds of Android's names either.

**Call:** fix

**Kind:** engineering

**Proposed:** Make the names agree, and leave the hand-written names where they are for now.

1. Use the version of `darkhamCardName.js` in finding 8. All 54 gallery pictures then have exactly the same names as the print page.
2. Add a test in `src/pages.test.jsx` that fails if the two pages ever differ again. `findNames` goes with the other helpers at the bottom of the file:

```js
it("calls each Darkham Horror player card the same on the gallery and the print page", () => {
    const { container: gallery } = renderAddress("/darkham/player-cards");
    const { container: printPage } = renderAddress("/darkham/print-and-play-player");

    expect(findNames(gallery, "img.card-image")).toEqual(findNames(printPage, "img:not(.investigator-token)"));
});

function findNames(container, selector) {
    return [...new Set([...container.querySelectorAll(selector)].map((image) => image.alt))].sort();
}
```

3. Add this under "Small jobs" in `docs/roadmap/backlog.md`: "**Keep the Arkham Horror card names in one list.** The two galleries and the home pages each type them beside the pictures. Search, filters or opening a card at full size would need the list anyway."

A screen reader user hears the same name for a card on both pages. Moving the names into one list would sound no different.

**Why:** The design rule `one-fact-one-home` names a card's name as something to keep in one place, so the reviewer has a point. But one list wouldn't replace the function. The print page would still have to match about 800 file names on another website to names.

Building the list now means rewriting two galleries and three home pages for no difference a visitor would notice, and the step doesn't ask for it. Two backlog ideas, search in the galleries and opening a card with its name, would need such a list. That's the time to decide its shape. The test covers the real risk until then.

The test can't tell if a correct name sits beside the wrong picture. The Worlds of Android has no print page to compare with, so its names have no such check.

**Found while deciding:**
- Design rules — `one-fact-one-home` favours one list, and `yagni` favours only what the step needs — `.claude/skills/code-design/SKILL.md`
- The backlog — search and filters for both Arkham Horror galleries, and opening a card at full size with its name — `docs/roadmap/backlog.md:17-18`
- The backlog — duplicated card filters are already recorded there as a small job, so this has a precedent — `docs/roadmap/backlog.md:32`
- The card pictures, 2026-12-23 — quotes are printed on both "Devils" cards, and the Forgotten Mirror cards have printed subtitles — [Deal with "Devils"](https://kenneth-siu.github.io/darkham-horror-card-images/PlayerCards/01x%20Deal-with-Devils-Front-Face.jpg)
- An earlier review, call still not confirmed by the user — it weighed the same rule against leaving code in place, and chose to leave it because a test would catch a mismatch — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 3
- Checked with nothing relevant: `principles.md`, `context.md`, git history

**Agent confidence:** 72 — a strict reading of `one-fact-one-home`, or plans to build gallery search soon, would favour one list now.

**From:** design, Medium, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 10. Should the filter panel become one shared component now, or stay copied on two pages until the backlog job is done?

**Context:** The gallery and the rankings page have the same filter panel: 11 symbol buttons for color and rarity. Each page's file holds the whole panel and the logic behind it.

**Before this change:** Both pages already had their own copy of the panel, the 11 on/off settings and the filtering logic. The buttons had no names. The backlog lists merging the copies as a small job.

**What this change does:** It rewrites all 11 buttons on both pages and types the same 11 names in both files. A new `FilterButton` shares only the button itself.

**Issue:** The finding is real, though nothing is wrong for a visitor today. The copying is older than this change, but the 11 names are new. If someone later renames or fixes a filter on one page and forgets the other, the two pages would describe the same button differently. The change also had to make the same edit 22 times, which is the cost the backlog job is meant to remove.

**Call:** fix

**Kind:** engineering

**Proposed:** Make one `src/frontend/components/CardFilters.jsx` and use it on both pages.
- It holds one list for colors and one for rarities. Each entry has the filter's name, its symbol and the rule for which cards match.
- It draws the whole panel, and exports a plain `filterCards(cards, filtersOn)` function.
- Each page keeps one piece of state, the names of the filters that are on, in place of 11 on/off settings.
- `FilterButton.jsx` goes away, because the panel is its only user.
- Remove "Share one copy of the card filters" from the backlog.
- Leave the style sheets alone. The two pages place the panel slightly differently, and the class names stay the same.

The filters would work and look as they do now.

**Why:** The design rules say a fact that two places must agree on gets one home, however few copies there are. They also rule out deliberate copies between files under `src/`. The backlog points the other way, since it lists this as a separate job for any time. But it shows the merge is already wanted, and this change rewrites every button in both copies anyway. Doing it now also makes the pull request smaller, and it lets finding 5 test all the buttons in one place.

**Found while deciding:**
- Backlog, "Share one copy of the card filters" — merging is already on the list, with no date. It came in with PR 1 — `docs/roadmap/backlog.md`, "Small jobs"; commit 820148d
- Roadmap rules — when a backlog job is done, remove it from the backlog — `docs/roadmap/CLAUDE.md:23`
- `code-design`, `one-fact-one-home` and `duplication-needs-a-contract` — keep one copy of a shared fact, and don't copy facts between files in `src/` — `.claude/skills/code-design/SKILL.md:69`, `:88`
- `code-design`, `make-the-change-easy-first` — restructure first rather than making the same edit in several places — `.claude/skills/code-design/SKILL.md:187`
- The two copies — the panels, settings and filter functions are identical — `src/frontend/pages/stc/cardImageGallery/CardImageGallery.jsx:38-104`, `:131-214`; `src/frontend/pages/stc/rankings/Rankings.jsx:126-209`
- Trial in a copy outside the repo, 2026-12-23 — the two pages and the shared component went from 478 lines to 203. Lint and all tests passed, including the new filter test on both pages. The main content of both built pages was exactly the same as before, apart from the codes the build puts in file names. I didn't look at it in a browser
- Archive — an earlier run said the filter code should move "only when a later change touches it". It was auto-accepted, so it doesn't show the user's own view — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 26
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`. The branch has no PR.

**Agent confidence:** 68 — the design rules and the trial favour doing it now. The backlog already lists it as a separate job, so a user who wants this large pull request kept to accessibility would leave it.

**From:** design, Medium, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 11. Should each mana symbol's name be written once on the archetypes page, instead of four times?

**Context:** `/stc/archetypes` shows two mana symbols in each of its ten rows. There are five colors, so each symbol appears four times.

**Before this change:** Each row listed its two symbols by hand, with no names.

**What this change does:** It adds `role="img"` and a color name to each of the 20 symbols by hand.

**Issue:** The finding is real. Each color's name is written four times in one file, and every new use of a symbol has to repeat both attributes. If someone forgets them, a screen reader user isn't told the color, and no test notices. All 20 are right today.

**Call:** fix

**Kind:** engineering

**Proposed:** In `src/frontend/pages/stc/archetypes/Archetypes.jsx`:
- Add a small lookup at the top, from each color code in `src/config.js` to its name and symbol.
- Give each archetype a plain list, such as `colors: [WHITE_COLOR, BLUE_COLOR]`.
- Draw the two named symbols in `getRow`, the one place that draws a row.

Keep the lookup in this file, because this is the only page that names a symbol on its own. The filter buttons use different names, such as "White cards". Don't change anything else in the table, such as its ten open and closed settings or the component's name, which has its own backlog job. The page would look and work the same.

**Why:** Each color's name and symbol belong together, and the design rules say to keep such a fact in one place. The change is small and stays in lines this work already rewrites. It also makes a forgotten name impossible for a new row, and lets finding 6's test cover all ten rows by checking three.

**Found while deciding:**
- `code-design`, `one-fact-one-home` — one copy of a fact, if copies drifting apart would cause a bug — `.claude/skills/code-design/SKILL.md:69`
- `code-design`, `find-the-documented-home` — the color codes are already in `src/config.js`, and what one page needs stays in that page's folder — `.claude/skills/code-design/SKILL.md:77`
- The repeated labels — `src/frontend/pages/stc/archetypes/Archetypes.jsx:29-153`
- Backlog — it covers only this component's wrong name, `Rankings`, and not the repeated symbols — `docs/roadmap/backlog.md`, "Name each page's component after the page"
- Trial in a copy outside the repo, 2026-12-23 — the file went from 208 lines to 172. Lint and all tests passed, and the main content of the built page was exactly the same as before
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, git history. The branch has no PR.

**Agent confidence:** 72 — the rule fits and the change is small. The user might leave it, since all 20 names are right and the page rarely changes.

**From:** design, Medium, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 12. Should the site keep the style that puts black behind the pages with a blurred full-page picture, when it's there mainly so accessibility checkers read those pages correctly?

**Context:** Ten pages, such as the rules FAQ, About, the galleries and the downloads pages, show white text over one darkened picture that fills the window. The picture sits in its own layer, `.background-image-container`, fixed in place behind the page. That layer already has a black background.

**Before this change:** The page itself had no background colour, so a browser takes it as white. Visitors saw the darkened picture. An accessibility checker looked past the picture layer, took these pages as white, and reported their white text as unreadable.

**What this change does:** It adds `body:has(.background-image-container) { background-color: black }` to `src/root.scss`. The comment above it starts "Never seen, but accessibility checkers need it".

**Issue:** The reviewer calls the rule needless, because the only checker in `npm test` has its colour check turned off. The roadmap step does need it, though: it asks that an automatic check "finds no serious problems on any page". The real fault is the comment. "Never seen" isn't quite true, because some browsers show the page's own colour when someone pulls past the top or bottom. There, these pages can now show black instead of white.

**Call:** fix

**Kind:** product

**Proposed:** Keep the rule where it is, and change only the comment. For example: "Accessibility checkers miss the black behind the picture, so without this they take these pages as white and report their white text. Some browsers also show this colour when you scroll past the end of the page." List the black past the page's end as a visible change in the pull request, with its reason.

Visitors would see what this change already gives them: the same pages, with black past the end in browsers that show it.

**Why:**
- Without the rule, a real browser check reports 46 pieces of text as serious contrast failures. With it, there are none. So the rule serves a written criterion, which is the test `yagni` sets.
- Adding the colour only inside a checking script would hide the false failures from that script alone. Anyone else running a checker would still get them.
- Black past the end suits these dark pages, and nothing else about their look changes. The step allows small visible changes if the pull request lists them.
- Moving the rule into the `blurred-page-background` mixin would put it beside the layer it describes. But the mixin is used on ten pages, so the build would write the rule ten times. The page's own colour also belongs with the other `body` styles. If someone renames the class, the pages still look right; only the checker results get worse.

**Found while deciding:**
- Roadmap step — an automatic check must find no serious problems on any page. The pull request lists each visible change and anything left over — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md`, "Acceptance criteria"
- My check in Chrome with `axe-core`, on the built site at 1280 px wide, 2026-12-23 — with the rule, no contrast failures on the 15 pages checked (all but the three print pages). Without it: 25 on `/stc/faq`, 10 on `/darkham/downloads`, 9 on `/stc/downloads` and 2 on `/about` — `src/root.scss:16`
- Roadmap changelog, 2026-12-23 — contrast was checked in a real browser, because the tests can't see colours — `docs/roadmap/changelog/2026-12-23-previews-and-accessibility-check.md`
- Code — the picture layer already has the same black — `src/frontend/components/mixins.scss:46` and `:61`
- Code — the site also tells browsers its theme colour is white, which some of them may use past the page's end instead — `src/root.jsx:22`
- An article on scrolling past a page's end — Chrome and Safari fill that area with the page's solid background colour. It's a developer's write-up, not official documentation, and I couldn't test it on a phone — https://dev.to/a-dev/css-overscroll-behavior-rubber-banding-the-right-color-behind-the-page-when-you-pull-it-47mj
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, archive, git history. The branch has no PR.

**Agent confidence:** 75 — the criterion supports keeping the rule, and I measured its effect. An owner who doesn't want a style that exists mostly for checkers would delete it and list the 46 false failures in the pull request instead.

**From:** design, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 13. Should the test also check that decorative pictures have empty alternative text?

**Context:** A screen reader reads out a picture's alternative text. Empty text tells it to skip the picture, which is right for decoration such as the blurred backgrounds and the plain sides of the two game boxes. Nearly every page has at least one of these.

**Before this change:** No picture had alternative text, and nothing checked for it.

**What this change does:** It gives every picture alternative text, empty for decoration. A new test in `src/build.test.js` checks that every other picture has a name. It leaves out pictures with the class `background-image`, `box-top` or `box-side`. The `axe-core` test beside it catches a picture with no `alt` at all.

**Issue:** The gap is real. If someone wrote `alt="Background"` on one of these, every test would pass, and a screen reader would read "Background" on that page. All of them are empty today, so nothing is wrong yet.

**Call:** fix

**Kind:** engineering

**Proposed:** Extend the existing test rather than adding a new one. Split the page's pictures into decorative ones, by those three classes, and the rest. Expect every decorative picture's `alt` to be empty, and every other picture's `alt` not to be. Rename the test to say both halves, for example "names every picture in %s, and leaves backgrounds and the sides of boxes unnamed". Visitors see no difference.

**Why:**
- The step asks for both halves: names for pictures that say something, and empty text for decoration.
- This change adds a line to the root `CLAUDE.md` that gives both halves and then says "`npm test` checks this". Today that's only true of the first half.
- The test already picks out these pictures in order to skip them, so checking them costs about one line. The test guide says to extend an existing test in a case like this.
- Someone new to the code could easily write "Background" there, thinking they're helping.

**Found while deciding:**
- Roadmap step — decoration, such as the background pictures, gets empty text — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md`, "Acceptance criteria"
- Root `CLAUDE.md`, a line this change adds — `""` for decoration, and "`npm test` checks this" — `CLAUDE.md`, "Rules for the whole site"
- My check of the built pages, 2026-12-23 — all 46 decorative pictures have empty text, and no other picture lacks a name. The new assertion would pass now — `src/build.test.js:102`
- My trial on the About page — with `alt="Background"` on its background, `axe-core` reports nothing. With no `alt`, it reports a critical problem
- Test guide — an assertion that needs the same setup belongs in the existing test — `.claude/skills/test-writing/SKILL.md`, step 2a
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`. The branch has no PR.

**Agent confidence:** 88 — the step and `CLAUDE.md` both state the behaviour, and the check is tiny. The only doubt is whether a mistake this small is worth guarding against.

**From:** tests, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 14. Should the new rule in `CLAUDE.md` say that the Page Not Found page is an exception to "Every page needs a description and a preview picture"?

**Context:** Someone who opens an address that doesn't exist sees the Page Not Found page. It isn't something people share or search for. The rule is in the root `CLAUDE.md`, which every agent reads before working here.

**Before this change:** There was no such rule, and no page had a description or a preview picture.

**What this change does:** It gives all 17 real pages both, through `PageHead`, and adds the rule. The Page Not Found page keeps only its title.

**Issue:** The same file says `src/routes.js` lists every page, and that list includes the Page Not Found page. So "every page" is wrong as written. An agent following it could add a description and picture nobody asked for, or think the tests check that page for them.

**Call:** fix

**Kind:** engineering

**Proposed:** Start the rule with "**Every page except the Page Not Found page needs a description and a preview picture,**" and leave the rest as it is. Don't add `PageHead` to the Page Not Found page.

**Why:** The roadmap step asks for descriptions on "each of the 17 pages", which leaves this one out. The docs rules say to spell out an exception only when an agent would otherwise get it wrong. That applies here, because "every" is a direct instruction and the repo's own page list includes this page. The fix is a few words. I chose the page's name over "every page with its own address" because it's quicker to understand.

**Found while deciding:**
- The step's first criterion covers "each of the 17 pages" — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md:7`
- The page list includes the Page Not Found page — `src/routes.js:7`
- That page sets only a title, with no `PageHead` — `src/frontend/pages/notFound/NotFound.jsx:10`
- The link preview tests go through the 17 addresses only — `src/build.test.js`, "has a link preview for %s"
- Docs rule on when to spell out an exception — `.claude/skills/docs-writing/SKILL.md:33`
- Past call to keep this page free of a real address for search engines. It also treats the page as separate from the 17. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-deploy.md`, entry 5
- Checked with nothing relevant: `principles.md` and `context.md`, PR (none for this branch yet), git history (the rule is new)

**Agent confidence:** 82 — the step and the docs rule both support it. If the user thinks "every page" is clear enough, they'd save the words.

**From:** docs, Medium, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 18. Which card names on the Darkham Horror print pages should be corrected to match the printed card, and how should the exceptions be stored?

**Context:** The two Darkham Horror print pages read each card's name from its picture's file name. File names use hyphens for spaces and can't hold quotes, so some names come out slightly wrong. A screen reader user hears the wrong version.

**Before this change:** The cards on these pages had no names at all.

**What this change does:** It turns every hyphen into a space and keeps the rest. "Self-Doubt" becomes "Self Doubt", and six different cards become "Narrow Steps q" to "Narrow Steps v".

**Issue:** It's real, and every example is right. I compared all the names with the pictures and found two more kinds:

- **A missed quote:** the act card is printed as "Cut off the head..." in quotes.
- **Subtitles run into the name:** 29 cards have a printed subtitle that the file name adds in lower case. "The Formless Flesh the back" is the worst, because it sounds like the back of a card. It's really the card subtitled "The Back".

**Call:** fix

**Kind:** product

**Proposed:** Use the version of `darkhamCardName.js` in finding 8. It has two rules and a short list of exceptions.

- **Exceptions, listed by hand:**

| File name says | Name becomes |
| --- | --- |
| `Brigand-12-Pounder` | Brigand 12-Pounder |
| `Cut-off-the-head...` | "Cut off the head..." |
| `Deal-with-Devils` | Deal with "Devils" |
| `Devil-Collector` | "Devil" Collector |
| `Partner-In-Crime-3` | Partner In Crime, level 3 |
| `Rubble-Filled-Corridor` | Rubble-Filled Corridor |
| `Self-Doubt` | Self-Doubt |
| `TheShadowEnemy`, `TheShadowText` | The Shadow |

- **Stray letters:** drop a single letter at the end, so all six say "Narrow Steps".
- **Subtitles:** a lower-case ending is a subtitle, so put a comma before it and capitalise it as printed. This covers:
  - Forgotten Mirror: Unidentified, Pillar of Strength, Pools of Contemplation, Port of Calm
  - Shuffling Horror: Born of Shadow, Creature of Night, Unleashed Fear
  - The Formless Flesh: The Back, The Bone, The Head, The Heart
  - Victorine & Bernard: The Guildmasters, Captured by Brigands
  - Mysterious Door: And a Mysterious Drawer, Sealed Shut
  - Golden Orb: Amplifying, Conspicuous, Dissonant, Ominous, Resonating, Unwieldy
  - Iron Crown: Dampening, Delusory, Glowing, Possessed, Prophesied, Sentient
  - Captain Renaudin: Retired Sailor, Too Old for This

In `darkhamCardName.test.js`:

- Change the expected names to "Brigand 12-Pounder", "Partner In Crime, level 3" and "The Formless Flesh, The Back".
- Add cases for `Narrow-Steps-q` ("Narrow Steps") and `Victorine-&-Bernard-captured-by-brigands` ("Victorine & Bernard, Captured by Brigands").
- Make the "leaves no trace" test look for a stray letter too, with `/Face|Copy|jpg|\dx|-| [a-z]$|\d$/`. Expect exactly these to match: "Brigand 12-Pounder", "Partner In Crime, level 3", "Rubble-Filled Corridor", "Rubble-Filled Corridor (back)" and "Self-Doubt".

Counting finding 8, 130 of the 812 pictures get a different name. The other 682 stay as they are.

**Why:** The step asks for the card's name and says the file names have "a few exceptions", so handling them is part of the job. The gallery in this same change already writes "Forgotten Mirror, Pillar of Strength", so the comma follows a form already chosen.

The subtitles work as a rule because every one follows the same pattern, and listing 29 would be longer. The hyphens, quotes and level follow no pattern, so they're listed.

**Found while deciding:**
- Every different picture on both print pages, 601 in all, viewed on 2026-12-23 — front names match the printed names apart from those above — [Self-Doubt](https://kenneth-siu.github.io/darkham-horror-card-images/Scenarios/1BeneathTheManor/EncounterBacked/01x%20Self-Doubt-Front-Face.jpg), [The Formless Flesh, The Back](https://kenneth-siu.github.io/darkham-horror-card-images/Scenarios/3BlindLeadingTheBlind/EncounterBacked/01x%20The-Formless-Flesh-the-back-Front-Face.jpg)
- The roadmap step — alternative text is the card's name, and file names spell it out "with a few exceptions" — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md:10` and `:20`
- The gallery's form for subtitles, levels and quotes — `src/frontend/pages/darkham/cardImageGallery/CardImageGallery.jsx:131-138` and `:154-155`
- Checked with nothing relevant: `principles.md`, `context.md`, the archive, git history

**Agent confidence:** 92 — the step asks for the card's name and the pictures show it. The comma form and "level 3" are the only parts that are a choice.

**From:** correctness, Low, confidence 100

**User's call:** auto-accepted

**Learned:** no

## 19. Which link previews should use a different picture, given that some of the current ones are small or upright and apps may crop them?

**Context:** When someone shares a link in Discord or on social media, the app shows a card with the page's title, description and a picture. Visitors never see this picture on the page itself.

**Before this change:** No page gave apps a picture.

**What this change does:** Each of the 17 pages names a picture from its own part of the site. The build makes a JPG up to 1200 pixels wide, but never enlarges a smaller original. The sizes in the built pages are:
- **410x258:** five Space the Convergence pages (home, gallery, rankings, archetypes, print and play), which all use the spaceship over a planet.
- **450x377:** the rules FAQ.
- **Upright:** `/stc/downloads` (564x671), `/darkham/downloads` (564x763) and `/twoa/investigators` (640x799).

**Issue:** Facebook suggests a wide shape, about 1.91 to 1, and shows pictures under 600x315 much smaller. Upright pictures may lose their top and bottom. I cropped the pictures to that shape to see what would be left:
- **`/darkham/downloads` looks wrong.** The picture is a candle, and the crop cuts off the top of the flame.
- **`/stc/downloads` still looks good.** The figure's head, hands and glowing panel all stay.
- **`/twoa/investigators` still looks good.** It loses the person at the bottom, but keeps a bright strip of neon city.
- **The small Space the Convergence pictures are well composed, only small.** They may look soft or appear as a small picture.

**Call:** fix

**Kind:** product

**Proposed:** Change one picture and accept the rest.
- **Swap:** in `src/frontend/pages/darkham/downloads/Downloads.jsx`, line 6, import `data/Darkham/darkhamSplash.jpg?preview` instead of `data/Darkham/downloadsSplash.jpg?preview`. That's the torch above the heroes in the snow, at 640x360. It's wide and nothing important is cropped. The address would be `../../../../../data/Darkham/darkhamSplash.jpg?preview`.
- **Keep:** the other 16 pages as they are.
- **Pull request:** say that six Space the Convergence previews use small pictures (410x258 and 450x377), because the repo has no larger wide art for that project. Larger originals of `data/stcMainSplash.jpg` and `data/rulesFaqSplash.jpg` would sharpen them with no code change.
- **After merging:** check `/stc`, `/stc/faq` and the two pages that keep upright pictures first.

A shared `/darkham/downloads` link would then show the same picture as `/darkham`, which is also the background on the downloads page itself.

**Why:** The step asks for "a picture that suits it", and a candle with its flame cut off doesn't suit. The torch picture is already that page's own background, so it's a better match than the reviewer's suggestion, `playerCardsSplash.jpg`. That one is a blacksmith's forge, and it stands for the player cards elsewhere on the site.

I'd turn down the reviewer's other swap, `twoaSplash.jpg` on `/twoa/investigators`. The current crop works, it's just wide enough for a large card, and it's the art behind the investigators section on `/twoa`. Swapping would make that link look the same as the campaign's home page.

For Space the Convergence, the wider files in `data/` are only 484 to 540 pixels wide, still under 600. They're also unused leftovers the backlog plans to delete. The owner chose the spaceship picture for all of that project's pages in 2025, so it's the right one to keep.

**Found while deciding:**
- The step asks for a title, description and "a picture that suits it" in Discord and other apps, checked after merging — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md:8`
- Changelog, 2026-12-23 — each preview shows background art from the site, a choice made without asking the owner. The swap still fits it — `docs/roadmap/changelog/2026-12-23-previews-and-accessibility-check.md`
- The pictures themselves, viewed whole and cropped to 1.91 to 1 — `data/Darkham/downloadsSplash.jpg`, `data/Darkham/darkhamSplash.jpg`, `data/Darkham/playerCardsSplash.jpg`, `data/downloadsSplash.jpg`, `data/twoa/playerCardsSplash.jpg`, `data/twoa/twoaSplash.jpg`, `data/stcMainSplash.jpg`, `data/rulesFaqSplash.jpg`
- The torch picture is already the background of the Darkham Horror downloads page — `src/frontend/pages/darkham/downloads/Downloads.jsx:18`
- Facebook's documentation — at least 1200x630 is best, 600x315 is the least for a large picture, about 1.91 to 1 avoids cropping, and smaller ones still show but much smaller — https://developers.facebook.com/docs/sharing/webmasters/images/
- X's large card — a 300x157 minimum and about 2 to 1, which every picture here is large enough for. This comes from a third-party guide, because X's own page wouldn't load — https://kb.theseoframework.com/?p=451
- Commit 8f1ce23, 2025-06-10 — the owner moved all the Space the Convergence pages to the same main background picture — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/8f1ce23
- Backlog — `stcSplash.jpg`, `draftSplash.jpg`, `loginSplash.jpg` and `printAndPlaySplash.jpg` aren't used by any code and are listed for clearing out — `docs/roadmap/backlog.md`, "Small jobs"
- Checked with nothing relevant: `principles.md`, `context.md` and the archive (no past call on preview pictures), PR (none for this branch yet). I found no official Discord documentation on sizes

**Agent confidence:** 65 — the crop problem is easy to see, but which art suits a page is the owner's taste. Apps that show the whole upright picture, as Discord may, would show the candle fine. Seeing the live previews would settle it.

**From:** correctness, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 20. Should the Space the Convergence card names typed as alternative text stay typed, be read from the card list, or stay typed with a test that compares them to the list?

**Context:** The rules FAQ, the Space the Convergence home page and the site's home page show 34 Space the Convergence cards between them. A screen reader reads each card's name from its alternative text. `data/rawCardList.js` holds the name of every card in the set, and the gallery, rankings and print pages read names from it.

**Before this change:** Pictures on these three pages had no alternative text, so no names were typed there for them. The FAQ's answers already had card names typed in their text.

**What this change does:** It types each card's name beside its picture on the three pages: 26 on the FAQ, 4 on `/stc` and 4 on the home page.

**Issue:** The names now live in two places, and nothing checks that they agree. They're nearly right today: 33 of 34 match. "Ingolf's Command" has a straight apostrophe where the list has a curly one, which a visitor is very unlikely to notice. The likelier trouble comes later. Someone could copy a FAQ entry, swap the picture and leave the old card's name, and no test would fail.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the names typed, and add one test to `src/pages.test.jsx`, run for `/`, `/stc` and `/stc/faq`:
- Load each page as if the visitor had scrolled through it, so every picture has its address.
- Match each picture to its card in the card list by that address.
- Expect the picture's `alt` to be that card's name.

This is stronger than the reviewer's version, which only checks that each name is somewhere in the list, so it would miss the wrong card's name. Change the one `alt` on the FAQ page to `Ingolf’s Command`, with the curly apostrophe. Leave the names in the FAQ's answers as they are. Visitors would see no difference.

**Why:**
- The design rule `one-fact-one-home` names "a card's name" as something to keep in one place, so two unchecked copies go against it.
- Reading the names from the list would follow the rule fully, but it costs visitors speed. The list's built file is 160 KB before compression, for between 4 and 26 names a page. The step before this one was about making pages lighter.
- A test keeps the copies the same without that download.
- An earlier review proposed no test for the card list's picture lookup, and that call was accepted without the owner looking. That line is one exact lookup, where ordinary mistakes already fail. Here, 34 names are typed by hand beside pictures.

**Found while deciding:**
- Design rules — a card's name is one fact, kept in one place — `.claude/skills/code-design/SKILL.md:69`
- My comparison of each picture's file with the card list, 2026-12-23 — 34 checked, and only "Ingolf's Command" differs — `src/frontend/pages/stc/faq/Faq.jsx:423`, `data/rawCardList.js:3627`
- My trial of the proposed test, in a copy outside the repo, 2026-12-23 — it passed for `/` and `/stc`. On `/stc/faq` it found all 26 cards and failed only on that apostrophe. I didn't try it with a wrong card's name
- Built site — the card list's file is 160 KB and the FAQ's own code is 22 KB — `build/client/assets/`
- Git history — before this month's formatting and image work, the card list last changed in May 2022, so a renamed card is unlikely — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/8157d1e
- Archive — an earlier run proposed no test for the card list's picture lookup. It was auto-accepted, so it doesn't show the owner's view — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 15
- Roadmap step — it says the card list has each card's name, but not where these pages should get theirs — `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md`, "Additional information"
- Finding 9 asks a similar question about the Arkham Horror names. Those have no list of names to compare with, so this call doesn't settle it.
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, backlog. The branch has no PR.

**Agent confidence:** 70 — the design rule fits, and the test works. The set is finished and its names rarely change, so an owner could fairly leave the typed names alone and skip the test.

**From:** design, Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 21. Should `PageHead` add the site's name to the end of each page title, or should every page keep typing it out?

**Context:** Visitors see "Keyboards & Dice" at the end of the browser tab's title, and in link previews. `PageHead` is the new component that writes the title, description and preview tags for each page.

**Before this change:** Each of the 17 pages and the Page Not Found page typed its full title into its own `<title>`. The name had no shared home in the code.

**What this change does:** It adds `SITE_NAME` to `src/config.js`, and passes each title through `PageHead`. Only the preview's site name tag uses `SITE_NAME`. The pages still type their full titles.

**Issue:** The change gives the site's name one home, then leaves 18 typed copies in the page titles. Changing the name means editing each one. Nothing is wrong today, and a missed page would fail a test, because `src/expectedPageTitles.js` lists every finished title.

**Call:** fix

**Kind:** engineering

**Proposed:** Let `PageHead` add the name, with the finished titles unchanged.
- **`PageHead`:** build the full title once and use it for both `<title>` and `og:title`: `` const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME; ``
- **16 pages:** pass only their own part, such as `title="About"` or `title="Downloads · Space the Convergence"`.
- **Home page:** pass no `title`, so its title is the site's name alone.
- **Page Not Found page:** keep its own `<title>`, with no `PageHead`, but write it as `` <title>{`Page Not Found · ${SITE_NAME}`}</title> ``. React needs the title to be a single string.
- **Leave alone:** `src/expectedPageTitles.js`, so the tests still check the finished text, and the name in the menu, in the About page's description and in `public/site.webmanifest`.

Visitors would see exactly the same titles.

**Why:** The design rule `one-fact-one-home` says to keep one copy of a value that several places must agree on, however few copies there are. It names `src/config.js` as the usual home, and this change has just put the name there. The tests catching a mismatch doesn't excuse the copies: `duplication-needs-a-contract` allows a checked copy only where the two sides can't share code, and says that never applies between files in `src/`. The diff already rewrites all 17 title lines, so this adds almost nothing to review. The home page's case is one short condition with a sensible default.

This fits the call on finding 14: the Page Not Found page stays without a description and picture either way.

**Found while deciding:**
- Design rules `one-fact-one-home` and `duplication-needs-a-contract` — `.claude/skills/code-design/SKILL.md`, "Where values live"
- The new constant, used only for `og:site_name` — `src/config.js:1`, `src/frontend/components/PageHead.jsx:9`
- The titles were typed out in full before this change too, so the pattern is old. The shared constant is new — `git grep "<title>" HEAD -- src`
- The tests hold every finished title, so a slip while making this change would fail — `src/expectedPageTitles.js`, `src/build.test.js`
- React's documentation — a title's contents must be a single string, so use a template string — https://react.dev/reference/react-dom/components/title
- Past call pointing the other way: a repeated folder name stayed because a test catches a mismatch and the fix wouldn't have given it one home. Here the fix does. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 3
- Checked with nothing relevant: `principles.md`, `context.md`, the roadmap step (it only asks that each page has its own title), PR (none for this branch yet)

**Agent confidence:** 74 — a written design rule covers it, but the benefit is small. If the user prefers to read or search for each full title in its page, or thinks the tests are protection enough, they'd leave it.

**From:** design, Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 22. Should the long pattern that reads a card's name from its file name be split into named steps, have its parts named, or stay as it is?

**Context:** `src/shared/darkhamCardName.js` turns the address of a picture on another website into a card's name for the two Darkham Horror print pages. The file names have many quirks and can't be changed from this repo.

**Before this change:** The file didn't exist.

**What this change does:** One long pattern reads the token mark, copy count, name, side and copy endings at once. A separate `if` handles the four Shadow cards.

**Issue:** It's a fair point about reading the code, and nothing breaks today. One part misleads: `side` can also hold `-token`, which isn't a side. Findings 8 and 18 also add rules that would make the pattern longer still.

**Call:** fix

**Kind:** engineering

**Proposed:** Split it into named steps, as in the version in finding 8:

- `isBack` decides the side.
- `removeSideAndCopyNumber` drops everything from the side onwards.
- `removeVariantMark` drops a stray digit or letter.
- `separateSubtitle` puts in the comma and calls `capitalizeTitle`.

The two lists at the top hold everything that follows no rule. The Shadow cards go in them, so their separate `if` goes. The group called `side` goes too.

Don't add a check for a file that isn't a `.jpg`. The new version can't stop the page from showing, and the "leaves no trace" test fails if a side, copy mark or `.jpg` is left in a name.

**Why:** This repo's clarity rule is "Clear beats clever": an expression that needs a comment to read should become named steps. If nothing else were changing, leaving the old pattern would be fine, because its tests explain it well. But findings 8 and 18 change what it must do. Those fixes are easier to follow as steps than as more pieces of one pattern.

**Found while deciding:**
- The clarity rule — `.claude/skills/code-clarity/SKILL.md:46`
- The current pattern and its `side` group — `src/shared/darkhamCardName.js:1-2` and `:10-11`
- Test in a copy outside the repo, 2026-12-23 — the new version passes the updated tests, lint and the format check
- Checked with nothing relevant: `principles.md`, `context.md`, the archive, the roadmap

**Agent confidence:** 82 — a written rule supports it, but how far to split is a matter of taste. If findings 8 and 18 were left alone, I'd leave this too.

**From:** design, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no
