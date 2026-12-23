# claude/m03-fix-bugs · 2026-12-23

Scope: branch against main

## 1. Now that the menu can grow, how should the Page Not Found page fill the rest of the window, and does the menu still need its five fixed heights?

**Context:** The Page Not Found page shows the main menu, then a picture that fills the rest of the window with "Whoops! There's nothing here..." in the middle. It's meant to fit the window exactly. To do that, `NotFound.scss` uses a mixin from `MainNavBar.scss`, `pageHeightMinusMainNavBar`, which takes the menu's height away from the window's. It's the mixin's only user.

**Before this change:** The menu had one fixed height for each range of window widths, so the subtraction was always right and the page fitted. Links that didn't fit in the menu were cut off.

**What this change does:** The fixed heights become minimum heights, so the menu grows when its links need another row. The Page Not Found page still subtracts the old heights.

**Issue:** The issue is real, and this change introduces it. When the menu grows, the page is taller than the window and scrolls a little for no reason. I measured the built page in a 900 px tall window:

| Font | Scrolls by | Widths with no scrollbar taking up space, as on phones | Widths with a desktop scrollbar |
| --- | --- | --- | --- |
| Inter | 33 px | 381–383 px | 381–398 px |
| Inter | 34 px | 597–606 px | 597–621 px |
| Liberation Sans | 33 px | 381–388 px | 381–403 px |
| Liberation Sans | 34 px | 597–612 px | 597–627 px |
| DejaVu Sans | 33 px | 381–389 px | 381–404 px |
| DejaVu Sans | 34 px | 597–616 px | 597–631 px |
| DejaVu Sans | 16 px | 1008 px and up | 1008 px and up |
| Carlito | none | none | none |

The reviewer's wider ranges only happen with a desktop scrollbar. Phones 390 px and 393 px wide weren't affected with any of these fonts, but one 384 px wide could be. The lasting problem is in the code: the five values look like the menu's height and no longer are.

**Call:** fix

**Kind:** engineering

**Proposed:** Let the browser work out the space that's left, and delete the five heights.
- In `NotFound.scss`, add `body:has(.not-found-page) { display: flex; flex-direction: column; min-height: 100vh; }`. Give `.not-found-page` `display: flex` and `flex-grow: 1`. Remove the mixin call and the `@use` of `MainNavBar.scss`.
- In `MainNavBar.scss`, delete the five `$main-navbar-*-height` values, `pageHeightMinusMainNavBar`, and the menu's `min-height` rules.
- Leave `MainLayout` alone, so the home and About pages aren't involved.

The Page Not Found page then fits the window at every width, and the menu is as tall as its links. The menu gets 1 px shorter in windows up to 596 px wide (181 to 180 px, and 113 to 112 px) and stays the same height in wider ones. Mention that pixel in the pull request's list of visible changes.

**Why:**
- The menu's height is one fact, and the content now sets it. A second copy typed in rem has already drifted, which `one-fact-one-home` warns about.
- Renaming the values to say "minimum" would make the names honest but leave the page scrolling.
- The minimums do nothing useful. The links' padding and a line height of 1 already give the same heights to within 1 px, with all four fonts.
- Styling `body` from the page's own style sheet follows a pattern already in `root.scss`. It also avoids adding a wrapper to a layout that two other pages share.

I tried this together with finding 2's fix. They touch the same file but don't depend on each other.

**Found while deciding:**
- The step — the menu is shown whole from 320 to 1920 px, keeps its look, and grows to fit wide fonts — `docs/roadmap/x-m03-tidy-up/x-01-fix-the-bugs.md:7-18`
- The mixin's only user — `src/frontend/pages/notFound/NotFound.scss:12`
- History — the owner added the subtraction in 2022, and the two narrow heights in 2025 when the menu got more links. Neither commit gives a reason beyond the height — [commit 0f1f9b6](https://github.com/Kenneth-Siu/keyboards-and-dice/commit/0f1f9b67f862bbac6dd2e21019b67060dd67e2ba), 2022-04-03; [commit ef3b685](https://github.com/Kenneth-Siu/keyboards-and-dice/commit/ef3b685370759f98a9ef1b8560e7fb6833de3126), 2025-06-10
- An existing `body:has(...)` rule for pages with a full-page picture — `src/root.scss:18`
- Line height is 1 for the whole site, so the menu's row heights don't depend on the font — `src/cssreset.css:122`
- Design rule: one fact, one home — `.claude/skills/code-design/SKILL.md`, `one-fact-one-home`
- Trial of both fixes in a scratch copy, 2026-12-23 — all 335 tests, the build and lint passed, and so did the format check on the two changed files. In Chromium, with four fonts, the page never scrolled from 320 to 1100 px wide. On the home, About and Page Not Found pages, nothing else moved by more than 1 px, apart from the link described in finding 2 and the Page Not Found page's own content, which is centred again
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, the backlog, PR (none yet)

**Agent confidence:** 86 — the trial shows it works, and it's the reviewers' own suggestion made specific. The owner might prefer to keep the minimum heights, because the menu then keeps its exact pixel height. I only tried it in Chromium.

**From:** design (also correctness and clarity), Medium, confidence 100

**User's call:** auto-accepted

**Learned:** no

## 2. How should the menu put "Darkham Horror" on a new row in narrow windows: with a margin sized to the links' text, or with a real row break?

**Context:** In windows from 381 to 596 px wide, the menu shows the site's name, then "Space the Convergence" and "Worlds of Android", then "Darkham Horror" and "About". Without help, "Darkham Horror" would move up beside "Worlds of Android" wherever it fitted. A large right margin on the "Worlds of Android" link stops that by filling the rest of its row.

**Before this change:** The margin was the window's width minus `19rem` (380 px). With Inter, the first two links are a little wider than that. So "Worlds of Android" dropped to its own row, and "About" went below the menu's edge, where nobody could see it.

**What this change does:** It raises the number to `22rem` (440 px) and stops the margin going below zero. "About" now shows with all four fonts I tried.

**Issue:** The issue is real, though nothing is broken today. The number has to be a bit more than the width of the first two links, but not so much more that "Darkham Horror" fits beside them. That depends on the font, the padding and the links' names. The old number failed for exactly this reason, and it's one of the bugs this step fixes. The new one hasn't been checked with the fonts Windows, macOS and phones use. The inner `calc()` does nothing, as the reviewer says.

**Call:** fix

**Kind:** product

**Proposed:** Force the row break and delete both margin rules from `.twoa a`, along with the number. In `MainNavBar.scss`:

```scss
@media (max-width: $smaller-screen-width) {
    ul::after {
        content: "";
        width: 100%;
        order: 1;
    }

    .darkham,
    .about {
        order: 2;
    }
}
```

An empty, full-width item after "Worlds of Android" pushes the last two links to the next row, whatever the font. The links stay in the same order, on screen and for the keyboard.

A visitor sees the same menu, with every link in the same place, except in a few narrow windows where the first two links don't fit side by side. That's 381–383 px with Inter, up to 381–389 px with DejaVu Sans, and about 15 px more with a desktop scrollbar. There, "Darkham Horror" sits beside "About" instead of beside "Worlds of Android". The menu is the same height either way.

Don't use the grid. It would line "About" up under "Worlds of Android" at every width in the range, which changes the look.

**Why:**
- The step asks for every link to be shown whole and for the menu to keep its look. A real break does both without depending on text widths, so it also covers the fonts nobody has checked.
- The comment rule says to change code that needs explaining rather than explain it, and rules out comments on how a layout is arranged. So removing the number is better than describing it.
- It takes about as many lines as the two margin rules it replaces.
- I labelled this product only because of the link that moves in those few widths. Both layouts there are new, since "About" was hidden before. If that doesn't matter to the owner, it's an engineering call.

If the margin stays instead, drop the inner `calc()` and add one line that names the mistake: "Keep this wider than the first two links together, or Worlds of Android drops to its own row."

**Found while deciding:**
- The step — "About" was missing at 381–606 px with Inter, the menu keeps its look, and other systems' fonts are unchecked — `docs/roadmap/x-m03-tidy-up/x-01-fix-the-bugs.md:10`, `:17-18`
- History — the owner added the margin with `19rem` when the menu got its "Worlds of Android" and "About" links. The commit doesn't explain the number — [commit ef3b685](https://github.com/Kenneth-Siu/keyboards-and-dice/commit/ef3b685370759f98a9ef1b8560e7fb6833de3126), 2025-06-10
- Comment and naming rules — change code that needs explaining, don't comment on how a layout is arranged, and no unexplained numbers inline — `.claude/skills/code-clarity/SKILL.md:26`, `:85-92`, `:103-111`
- Look rule — the site's style is deliberate — `CLAUDE.md`, "Rules for the whole site"
- Trial of both fixes in a scratch copy, 2026-12-23 — I compared every link's position on the home, About and Page Not Found pages with four fonts, at every width from 320 to 639 px and every 20 px up to 1300 px. No link moved by more than 1 px, except in the few widths above. Tests, build and lint passed
- Past calls on comments — they dropped a comment when a check caught the mistake. All were accepted without the user looking, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entries 8, 9 and 15
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the backlog, PR (none yet)

**Agent confidence:** 72 — the evidence favours removing the number, but nothing covers this exact case. The margin works with every font tried, so the owner could reasonably leave it with a short comment. I only tried the break in Chromium.

**From:** design (also clarity), Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 3. Can the bug-fixing step be marked finished when the menu hasn't been measured with the fonts Windows, macOS and iPhones use, and the pull request that must list the visible changes isn't open yet?

**Context:** Every page with the main menu shows the site's name and four links. The site ships no font of its own. It uses whatever the visitor's device has, so the width of the menu's text differs between devices. In the roadmap, `x-` in front of a step's name means it's finished.

**Before this change:** The step didn't exist. The menu bug was in the backlog. With some fonts, the site's name wrapped and was cut off in wide windows, and the About link was out of sight on some narrow screens.

**What this change does:** It fixes the menu and adds the step already named `x-01-fix-the-bugs.md`. The step's note says the menu was measured with four fonts on Linux, and not with the fonts Windows, macOS and phones use.

**Issue:** The gap is real, and the step says so openly. `docs/roadmap/CLAUDE.md` wants every criterion checked before the `x-`. The first three criteria name widths and pages, not fonts or devices. So the question is whether the fonts measured are a fair stand-in. The fourth criterion, that the pull request lists each visible change, can't be met until the description is written.

**Call:** leave

**Kind:** engineering

**Proposed:** Keep the `x-`, the step's note and the changelog link as they are. No file changes. Two things go in the pull request's description:
1. **The visible menu changes, compared with the live site.** From the diff:
   - The site's name always stays on one line.
   - The other links sit slightly closer together in wide windows.
   - The About link no longer drops out of sight on narrow screens.
   - The menu grows taller if its links need two lines.
2. **What wasn't tried.** Say the menu wasn't tried on a real Windows, macOS or iPhone device, and suggest a quick look at it on the owner's own computer and phone. This doesn't hold up merging.

If the description goes out without the list of changes, the fourth criterion isn't met. The `x-` and the changelog link would then have to be undone.

**Why:**
- The menu holds up well beyond the fonts the step lists. I measured it with three more, including Roboto, the usual Android font and one the site asks for by name. Nothing was cut off at any width.
- The fix doesn't depend on one font's width. The name can't wrap, and the menu can now grow, so a wider font makes it taller rather than cutting it off. DejaVu Sans, whose site name is the widest of those I measured, shows this.
- The links and downloads step was handled the same way. It was marked done with a note that Cockatrice hadn't been tried on Windows or macOS. Its pull request said so too, and it was merged.
- Nothing here needs the work to be on `main` first, which is the rule's reason for holding back the `x-`. An earlier call kept the `x-` on a step whose last criterion was a table in a pull request not yet open.

**Found while deciding:**
- My own measurement, 2026-12-23 — I built a copy of this branch and opened `/stc` in Chromium at every whole-pixel width from 320 to 1920, with Roboto, Open Sans, Noto Sans, Inter and DejaVu Sans. No link went past the menu's edges or overlapped another, and no page scrolled sideways. Links took two lines only with DejaVu Sans, from 1008 px up. I didn't measure the keyboard outline separately. It's drawn inside each link, and every link was inside the menu — `src/frontend/components/navBars/MainNavBar.scss:62`
- The fonts the site asks for — Apple's system font, Segoe UI, Roboto, Helvetica Neue, Arial, then Noto Sans — `src/root.scss:4`
- The step's criteria and its note on what was measured — `docs/roadmap/x-m03-tidy-up/x-01-fix-the-bugs.md:7-10`, `:18`
- Roadmap rule — a step is finished once every criterion is checked, and its name waits for checks that need the work on `main` — `docs/roadmap/CLAUDE.md`, "Marking work done"
- Links and downloads step, 2026-12-23 — marked done while untried on Windows and macOS — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md:20`, https://github.com/Kenneth-Siu/keyboards-and-dice/pull/9
- Past call on the pull request criterion — keep the `x-`, and make sure the list is in the description before merging. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 13
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, PR (none for this branch yet)

**Agent confidence:** 84 — a merged precedent and my measurements support it. Segoe UI and Apple's system font are still unmeasured, because I couldn't get either here. A cut-off menu on a real Windows or Apple device, or the owner wanting to look before calling it done, would change the call.

**From:** docs (also design), High, confidence 35

**User's call:** auto-accepted

**Learned:** no

## 4. Should the changelog entry say that step 02 also removes unused code and the setting for the site's path?

**Context:** Visitors never see this. The changelog records how the plan changed and why, so someone can look up an old choice later. This entry records the plan for the third milestone.

**Before this change:** The entry didn't exist. The backlog listed the small jobs, including removing unused code and the path setting.

**What this change does:** It adds the entry. For step 02 it says "Only pictures, icons and test leftovers that nothing uses are deleted", then that originals stay, and that the owner was told this and didn't object.

**Issue:** The finding is real. Read as written, "only" rules out deleting code and settings. But step 02 removes `getCard`, `basePower`, `SITE_PATH`, `sitePath.js` and its test, and the second build in `src/build.test.js`. The sentence is about the unused files job, but nothing says so. It matters if someone checks the entry to see whether deleting code was planned.

**Call:** fix

**Kind:** engineering

**Proposed:** In `docs/roadmap/changelog/2026-12-23-tidy-up-planned.md`, change the second bullet to:

> - [Clear out leftovers](../x-m03-tidy-up/x-02-clear-out-leftovers.md) has all the small jobs from the backlog. Of the files nothing uses, only pictures, icons and test leftovers are deleted. Anything that looks like an original stays. The owner was told this and didn't object. The step also removes code nothing uses and the setting for the site's path.

Step 02 stays the same. The entry then matches it.

**Why:**
- The entry and the step should agree, and the step is the spec. Its criteria, and the backlog items they came from, clearly include code and the path setting.
- The new sentence goes after "The owner was told this and didn't object" on purpose. That remark is about which files go and which stay. Putting the code and setting before it, as the reviewer's wording could, would claim the owner was told something the evidence doesn't show.
- The entry is new in this branch, so correcting it doesn't rewrite an old record.

**Found while deciding:**
- The entry — `docs/roadmap/changelog/2026-12-23-tidy-up-planned.md:6`
- Step 02 — its criteria remove unused code and everything about the path setting — `docs/roadmap/x-m03-tidy-up/x-02-clear-out-leftovers.md:18`, `:20`
- The backlog before this branch — unused files, unused code and the path setting were separate small jobs. The advice to ask before deleting originals was only in the files job — `docs/roadmap/backlog.md` at commit 7ab866c, "Small jobs"
- The coordinating session's brief, as quoted in finding 7 — step 02 covers everything under "Small jobs", including unused code and the path setting
- Roadmap rules — the changelog is read to learn why an old choice was made — `docs/roadmap/CLAUDE.md`, "Changelog"
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, PR (none for this branch yet)

**Agent confidence:** 90 — the step and the old backlog both contradict the sentence as written. Only the exact wording is open.

**From:** docs, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 5. Should the rule that turns `?players=` into a number of players be tested on its own, with only a couple of page tests left, or stay tested entirely by rendering the print page?

**Context:** `/darkham/print-and-play-scenario` shows the Darkham Horror scenario cards to print. An address such as `?players=2` changes how many copies of some supply cards it shows. This issue is only about how that rule is tested, so visitors see no difference either way.

**Before this change:** The page took whatever `?players=` held and used it unchecked. There was no separate function to test. Page tests covered no value, an empty value and `1` to `4`. A second group, marked `it.fails` because the bug was known, covered `abc`, `-1`, `1.5`, `0` and `5`.

**What this change does:** It fixes the bug with a small new function, `readNumberOfPlayers`. The function accepts 1 to 4 and counts anything else as four. It's private to the page's file. The five bad-number tests lose their `it.fails` marker and otherwise stay the same, so all 11 values are still checked by rendering the whole page each time.

**Issue:** The finding is real and comes from this change, because the function is new here. The repo's test guide says to test logic like this directly, and not to repeat every case in page tests. It isn't a gap in protection, though. I broke the rule five ways in a copy, and the existing page tests caught each one. They're also quick, at about 20 to 40 ms each. So the gain is that the tests sit where the guide says, and that a failure points straight at the rule.

**Call:** fix

**Kind:** engineering

**Proposed:**
1. Move `readNumberOfPlayers` and its two constants out of `PrintAndPlayScenario.jsx` into a new file beside it, `src/frontend/pages/darkham/printAndPlay/numberOfPlayers.js`. Export the function and `DEFAULT_NUMBER_OF_PLAYERS`, which the page still needs for its starting value. Put it beside the page rather than in `src/shared/`, because only this page uses it.
2. Add `numberOfPlayers.test.js` next to it, with one `it.each` over all 11 values: no `players`, empty, `1` to `4`, `abc`, `-1`, `1.5`, `0` and `5`.
3. In `src/pages.test.jsx`, replace the two groups of players tests with one group of two rows: `?players=3` shows cards for three players, and `?players=5` shows cards for four. Name it something like "prints the supply cards at '%s' for %i players".
4. Leave the test that turns the built page for four players into the page for two as it is.

Use `5` as the bad value in the page test, not `abc`. If the page stopped using the function and went back to "the number, or four", `abc` would still give four and the test would pass. `5` would fail.

The page behaves exactly as this branch already makes it behave.

**Why:** The `test-writing` skill covers this directly. When a change touches logic inside a page component, that logic moves into an exported plain function and is tested there, and page tests don't cover every branch again. The design rule against splitting code only for tests doesn't stop it, because the function does real work and this branch already wrote it as a separate function. The site has done the same with its card filters.

The coordinating session's brief said the `it.fails` tests "should become ordinary passing tests". That is about removing the marker once the bug is fixed. All five bad values are still checked by ordinary passing tests, and one is still checked on the page, so I don't read the brief as asking for them to stay page tests.

**Found while deciding:**
- `test-writing` skill, steps 2c and 3 — logic inside a page component moves into an exported plain function and is tested there; page tests stay few and don't repeat every branch — `.claude/skills/test-writing/SKILL.md`
- Where that rule came from: an earlier review, 2026-12-22 — it was added because agents might otherwise test every branch by rendering the page, and it named this same print page as an example. It was auto-accepted, so it isn't the owner's own words — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 26
- `code-design` skill, `no-split-for-tests` — moving real logic out of a component into a plain function is fine — `.claude/skills/code-design/SKILL.md:170`
- The card filters — `filterCards` is exported and has its own test of every filter, and the page tests only check that the buttons work — `src/frontend/components/CardFilters.test.jsx`, `src/pages.test.jsx`, "filters the cards at %s…"
- A decision that went the other way, 2026-12-23 — the random quote on `/stc` got a page test and no unit test, because one page test caught every break. That pick has two cases, where this rule has 11. It was auto-accepted too — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, the entry on the random quote
- A plain file beside its page already exists — `src/frontend/pages/stc/home/karnFlavorTexts.js`
- The roadmap step — says what the page must do for good and bad numbers, and nothing about where the tests go — `docs/roadmap/x-m03-tidy-up/x-01-fix-the-bugs.md:11`
- Git history — the players page tests date from the static site build, commit 11f79e0, when there was no function to test — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/11f79e0
- Trial in a copy outside the repo, 2026-12-23, on the pinned Node 26 — with the change above, the page tests and the new test passed, the format check and lint passed on the changed files, and the site built. The remaining page tests failed when the page ignored the address, and when it read the number without the function. The new unit test failed when `1.5` was read as `1`.
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the backlog, the GitHub API (no PR for this branch, and no comments on PRs 1 to 9)

**Agent confidence:** 84 — the written rule fits this case, but it was added by an auto-accepted call and never confirmed by the owner. The call would change if the brief meant that these exact page tests should stay, or if the owner thinks moving five lines isn't worth a new file when the page tests already catch every break.

**From:** test, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 6. Now that the bad-number tests are ordinary tests, should they stay separate from the other test of the same rule, or become one?

**Context:** `src/pages.test.jsx` checks that each page shows the right things. Two groups of tests in it check how many supply cards `/darkham/print-and-play-scenario` shows for a `?players=` value. Visitors never see this.

**Before this change:** The two groups had to be separate. The bad numbers were a known bug, so their group was marked `it.fails`, which a normal group can't share.

**What this change does:** It fixes the bug and removes the marker. Both groups now open the same page with a `?players=` value and count the same cards.

**Issue:** The finding is real and comes from this change, since the marker was the only reason for two groups. The rule "anything else counts as four" is now split: no value and an empty value are in the first group, and the bad numbers are in the second. Nothing goes untested. It only makes the tests harder to follow and leaves two places a new case could go.

**Call:** fix

**Kind:** engineering

**Proposed:** Decide this with finding 5. Its fix settles this one: all 11 values go into one table in the new `numberOfPlayers.test.js`, and one group of two rows stays in `src/pages.test.jsx`. Nothing more is needed.

If finding 5 is turned down, use the reviewer's first option. Add `?players=abc`, `-1`, `1.5`, `0` and `5` to the first table, each expecting 4, and delete the second group. Reword the test's name too, because "the number of players in the address" isn't true for `abc`. Something like "prints the supply cards at '%s' for %i players" fits every row.

**Why:** The `test-writing` skill says to use one `it.each` when cases take the same steps and differ only in their inputs and results, and to keep separate tests for behaviour that really differs. These cases take the same steps, and the expected number in each row already shows which values fall back to four. One table also matches how the roadmap step states it, as a single rule.

**Found while deciding:**
- `test-writing` skill, step 2d — one `it.each` for cases with the same steps, and separate named tests only for different behaviours — `.claude/skills/test-writing/SKILL.md`
- `test-writing` skill, step 2b — `it.fails` marks a known bug until someone fixes it, which is why the second group existed — `.claude/skills/test-writing/SKILL.md:53`
- The two groups — same page, same check — `src/pages.test.jsx:219-239`
- The roadmap step — gives one criterion for good and bad numbers together — `docs/roadmap/x-m03-tidy-up/x-01-fix-the-bugs.md:11`
- Trial in a copy outside the repo, 2026-12-23 — the single table and the two-row page group passed with finding 5's fix. I didn't run the version for when finding 5 is turned down.
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, the GitHub API (no PR for this branch)

**Agent confidence:** 88 — the test guide covers this directly, and either answer on finding 5 ends in one table. It would change if the owner likes a separately named test that spells out the bad-number rule.

**From:** design, Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 7. Should step 02, "Clear out leftovers", stay one step, or be broken into smaller steps in a folder beside it?

**Context:** Visitors would see no difference, because the step's last criterion is that every page looks and works as before. A step is usually built in one cloud session and becomes one pull request, so its size decides how much the owner reads at once.

**Before this change:** These were five separate small jobs in the backlog, not planned into any step.

**What this change does:** It puts all five in one step: unused files, one list of Arkham Horror card names, unused code, component names, and the path setting. The backlog entries are removed.

**Issue:** The finding is fair. The roadmap rules say to split wherever there's a clean dividing line, and these jobs don't depend on each other. The card list also adds something, though the step is called "Clear out leftovers". Against that, the brief for this work asked for exactly two steps and listed these five jobs under the second. It matters only when step 02 is built: one larger pull request, and no part marked done alone.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing in the plan. Step 02 stays one file with all five jobs. Whoever builds it can commit each job separately, so the path setting change can be read, or undone, apart from the picture deletions. If the step turns out too large, the rules let the builder add a `02-clear-out-leftovers/` folder of smaller steps then.

**Why:**
- The brief is specific to this work and newer than the general rule. It gave both the number of steps and what goes in the second.
- Each job was filed as small, and they share one test: nothing a visitor sees changes.
- Waiting costs nothing, because a folder of smaller steps can be added later without renaming anything.
- The brief came from the coordinating session. I found nothing showing that the owner chose the number of steps themselves.

**Found while deciding:**
- The coordinating session's brief, as quoted in the finding — step 02 is everything under "Small jobs", with the five jobs named
- Splitting rule — split wherever there's a clean dividing line, and each part should do one thing someone can check. This points the other way — `docs/roadmap/CLAUDE.md`, "Splitting a step"
- Layout rule — a step can get a folder of smaller steps beside it when it needs breaking down — `docs/roadmap/CLAUDE.md`, "Layout"
- Step examples — one large step was kept whole on purpose, but because its parts depended on each other. That isn't true here, so it only shows the rule can be broken for a reason — `docs/roadmap/step-examples.md`, "Splitting"
- The backlog before this branch — all five were under "Small jobs", the card list included — `docs/roadmap/backlog.md` at commit 7ab866c
- The changelog entry — records the milestone as two steps, the second holding all the small jobs — `docs/roadmap/changelog/2026-12-23-tidy-up-planned.md:3-6`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (no call on splitting a step), PR (none for this branch yet)

**Agent confidence:** 68 — the brief points one way and the written splitting rule the other. The owner saying they want small pull requests, or that the two steps were only a rough outline, would change the call to adding the folder.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
