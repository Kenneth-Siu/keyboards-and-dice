# claude/m03-clear-out-leftovers · 2026-12-23

Scope: branch against main

## 2. Should the Darkham Horror print pages take three typed card names from the new shared list, with a test comparing the other Darkham Horror names, or should both stay as they are?

**Context:** Two print pages, `/darkham/print-and-play-player` and `/darkham/print-and-play-scenario`, show every Darkham Horror card for printing. A screen reader reads each card's name from its picture's alternative text. The print pictures are on another website, so `src/shared/darkhamCardName.js` works out each name from the picture's file name. A short list in that file holds the names a file name can't spell, such as `"Devil" Collector` with its quotes. The home page, `/darkham` and the player card gallery show some of the same cards.

**Before this change:** The home page, `/darkham`, `/twoa` and the two galleries each typed card names beside their pictures. The print pages worked theirs out, as they do now. One test compared the player card gallery with the player print page. Nothing compared the scenario cards on `/` and `/darkham` with the scenario print page.

**What this change does:** It moves the names typed on those five pages into `src/shared/arkhamCardNames.js`. It doesn't touch `darkhamCardName.js` or the print pages.

**Issue:** The finding is real, but nothing is wrong for a visitor today, because all the names agree. There are two separate parts:

- **Three names are typed in two files under `src/shared/`:** `Deal with "Devils"`, `"Devil" Collector` and `Partner In Crime, level 3`. This change creates that overlap between shared files, though the names were already typed twice before it. If someone corrects only one copy, the existing player card test fails, so it can't slip through unnoticed.
- **Five scenario cards have no check:** Collected, The Collector, Dangers in the Dark, Pressures of the Dark and Evil Within. That gap is older than this change. A wrong edit to one of these in the list would pass every test, and a screen reader would then read different names on different pages.

**Call:** fix

**Kind:** engineering

**Proposed:** Do both small things. Leave the rest of `darkhamCardName.js` as it is.

1. In `src/shared/darkhamCardName.js`, import the list and use it for the three shared names. The other entries, such as "Self-Doubt", stay typed there, because only the print pages show those cards.
2. In `src/pages.test.jsx`, add a test that every Darkham Horror card named on `/` and `/darkham` has the same name on a print page.

Every page would show and say exactly what it does now. Correcting one of the three names would then change the gallery and the print page together. Misspelling a scenario card's name in the list would fail the tests.

**Why:**

- **The three names:** the design rule `one-fact-one-home` uses a card's name as an example of something to keep in one place, "however few copies there are". `duplication-needs-a-contract` adds that files under `src/` build into one site, so a deliberate copy between them is never justified.
- **The scenario names:** these can't simply share the list, because the print page reads them from file names on another website. The same rule covers that kind of boundary and asks for a check that fails when the two sides differ.
- **The step doesn't rule this out.** It names the five pages that must use the list and leaves out the print pages, but nothing says they should keep their own copies.
- **One small cost:** once the three names are shared, a typo in one reaches both pages, so comparing the pages no longer catches it. Other tests spell out `Deal with "Devils"` and `Partner In Crime, level 3`, but none spells out `"Devil" Collector`.
- **The test is the weaker half.** These names are printed on finished cards, so they're unlikely to change. If only one part is wanted, do the three names and skip the test.

**Found while deciding:**

- Design rules, `one-fact-one-home` and `duplication-needs-a-contract` — keep one copy of a card's name. Copy only across a boundary such as the image website, with a check — `.claude/skills/code-design/SKILL.md`
- The roadmap step — each Arkham Horror card's name is in one list, used by the two galleries, the two campaigns' home pages and the site's home page. The print pages aren't mentioned — `docs/roadmap/x-m03-tidy-up/x-02-clear-out-leftovers.md`
- An earlier review of these names, 2026-12-23 — one list wouldn't replace working names out from file names. It added the player card test and put the list in the backlog. It was auto-accepted, so it doesn't show the owner's view — `.claude/decision-maker/archive/2026-12-23-claude-m02-accessibility.md`, entry 9
- The same review, on typed Space the Convergence names — proposed a test comparing them with the card list. Also auto-accepted — same file, entry 20
- PR 8, 2026-12-23 — says the print pages work names out from file names with a short list of exceptions, and that this was decided without asking the owner — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/8
- The existing tests — one compares the gallery with the player print page. The new one in this change compares the five pages with each other, but not with the print pages — `src/pages.test.jsx`
- A trial of both changes in a copy outside the repo, 2026-12-23 — the tests, format check and lint passed. Changing each of the five scenario names in the list to a wrong one made the new test fail each time
- Git history — before this month, the list of print pictures last changed in April 2022, so these names rarely change — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/3180532
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the backlog, the roadmap changelog. The branch had no PR yet.

**Agent confidence:** 74 — the design rules cover the three names directly. The test is less certain: an owner who sees these names as final could fairly skip it, or leave both parts alone.

**From:** design-reviewer, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
