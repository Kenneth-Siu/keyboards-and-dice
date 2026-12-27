# claude/browser-tests-missing-journeys · 2026-12-27

Scope: branch against origin/main

## 2. Should the tests that open a print page in a new tab also wait for React to start on that page?

**Context:** From the downloads pages, a visitor clicks a link and a print page opens in a new tab. The built pages arrive as finished HTML, and React then takes over in the browser. `openPage` in `browserTests/siteTest.js` waits for that, so that a click on a button isn't made too early.

**Before this change:** No browser test opened a page in a new tab. Each print page had its own test, which opens it directly with `openPage`, waits for React, and checks the title, the content and every picture. Those tests are still there.

**What this change does:** It clicks each print link and checks that the right page opens in a new tab. `openInNewTab` returns as soon as the tab exists. With the fix already under way, the test ends once the print page's title and first card show.

**Issue:** The finding is right that an error can be missed. In a copy, I made `/stc/print-and-play` report an error when React starts. The new-tab test passed all 10 runs. The page's own test, "shows /stc/print-and-play…", failed all 10. So the full set of tests still catches a broken print page. The only gap is when someone runs the new-tab test alone.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The new-tab test checks the journey: the link opens the right page in a new tab. The page's own test checks that the page works.

If the user wants it closed, export `waitForScriptsToTakeOver` from `siteTest.js` and call it on `printPage` before `expectPage`. In the copy, that made the new-tab test fail all 10 runs too. It shouldn't go inside `openInNewTab`, because the stand-in for other websites has no React.

**Why:**
- The wait exists so that a click doesn't come before a button works. Its comment says so. Nothing is clicked on the print page.
- `expectPage` already retries until the title and content show, so it isn't checked too early.
- The new-tab tests are already losing their repeat of the picture check, because the pages' own tests cover it. The same reason applies here.
- The test guide says to try each thing once.

**Found while deciding:**
- The wait and its comment — it's there so clicks aren't made too early — `browserTests/siteTest.js:92-106`
- The pages' own tests — open every page with the wait, at both screen sizes — `browserTests/site.browser.js:82-89`
- Test guide — "Try each thing once" in browser tests — `.claude/skills/test-writing/SKILL.md`, step 2c
- Roadmap step — a test fails if the browser's console reports an error. This is the best argument for the fix, but the page's own test already meets it — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`
- An earlier review kept this wait because buttons are visible before they work. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 8
- Trial in a copy outside the repo, 2026-12-27 — results above
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the changelog, pull request 22 (only a placeholder description)

**Agent confidence:** 72 — the fix is only an export and one line. A user who wants every test to catch every console error, even when run alone, would take it.

**From:** correctness (also design), Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 3. Should the browser tests also open the Darkham Horror card PDFs and the Worlds of Android mini cards, or is one print file for each page enough?

**Context:** The downloads pages for the two Arkham Horror campaigns list what a visitor needs to print, as numbered items. Darkham Horror has the campaign guide, the investigator cards and the campaign cards, each one PDF. The Worlds of Android has the campaign guide in three parts, the mini cards in two versions, and the rest of the cards in three versions.

**Before this change:** No browser test clicked any of these links. `npm run check-links`, run by hand, checks that each address still works, but not that the right words lead to it.

**What this change does:** It opens the guide for each campaign, and one version of the rest of the cards for The Worlds of Android. It skips the mini cards and both Darkham Horror card PDFs.

**Issue:** The finding is real. The tests cover some numbered items and not others, and nothing says why. Someone printing Darkham Horror needs all three PDFs, and the two that hold the cards aren't tested. In a copy, I swapped the addresses of those two PDFs. All 414 tests in `npm test` passed, and nothing in the current browser tests clicks either link.

**Call:** fix

**Kind:** engineering

**Proposed:** Test each numbered item once. Add three entries to `OUTSIDE_LINKS`:
- `/twoa/downloads`, "with bleed", opens `/\/minis-bleed\.pdf$/`
- `/darkham/downloads`, "investigator cards", opens `/\/DarkhamHorrorPlayerCards\.pdf$/`
- `/darkham/downloads`, "campaign cards", opens `/\/DarkhamHorrorCampaignCards\.pdf$/`

Leave out the other guide parts, "without bleed" and Letter. They're other versions or parts of an item that's already tested.

`/darkham/downloads` has two links called "campaign cards", so the test has to pick the one to another site. Finding 12 has that change, and the two should go in together. The roadmap line, "open the mods and print files on other websites", then needs no change.

**Why:**
- The owner asked for a test for each journey that has none. The test guide calls a journey "something a visitor sets out to do", and getting the cards to print is the main one on this page.
- "Not every edge case" and "try each thing once" are why the other versions stay out.
- It costs three entries in a list, and each test took about 0.3 seconds. With them added, the two swapped PDFs failed both of their tests.

**Found while deciding:**
- The owner's request for this change, in the brief — a test for each journey without one, not every edge case
- The numbered items on each page — `src/frontend/pages/darkham/downloads/Downloads.jsx:51-82`, `src/frontend/pages/twoa/downloads/Downloads.jsx:56-102`
- The current list — `browserTests/site.browser.js:67-75`
- Test guide — what a journey is, and that each has a browser test — `.claude/skills/test-writing/SKILL.md`, step 2c
- Changelog, 2026-12-26 — the owner chose a browser test for every user journey — `docs/roadmap/changelog/2026-12-26-browser-test-for-every-journey.md`
- Roadmap step — "open the mods and print files on other websites", without saying which — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`
- Trial in a copy outside the repo, 2026-12-27 — with this and findings 11 and 12, all 98 browser tests, lint and the format check passed
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, pull request 22 (only a placeholder description)

**Agent confidence:** 74 — nothing says whether each file is its own journey. A user who sees "print the campaign" as one journey would keep one file for each page.

**From:** test, Medium, confidence 68

**User's call:** auto-accepted

**Learned:** no

## 7. Should `file`, `fileArrives` and `otherSite` in the browser tests be renamed to say what they really hold?

**Context:** Visitors never see this. The browser tests open the built site in Chromium and use it as a visitor would. One new test clicks the link to the Cockatrice card file on `/stc/downloads` and checks what comes back. Another clicks links to other websites and checks which address opens in the new tab.

**Before this change:** Neither test existed.

**What this change does:** It adds both tests.
- In the Cockatrice test, `fileArrives` holds the wait for the answer, and `file` holds the answer: its status, its text and so on.
- In the other-website test, `otherSite` holds the new tab.

**Issue:** Real, but small. The next lines, `file.status()` and `file.text()`, show that `file` isn't a file, so few readers would be misled for long. The names also don't match the ones around them:
- The Page Not Found test in the same file calls the same kind of value `response`.
- The print-page test calls the same kind of value `printPage`.
- `fileArrives` reads like a yes-or-no value.

**Call:** fix

**Kind:** engineering

**Proposed:** In `browserTests/site.browser.js`:
- Rename `file` to `fileResponse`.
- Rename `otherSite` to `otherSitePage`.
- Rename `fileArrives` to `fileResponsePromise`, not the reviewer's `fileResponseArrives`, which still reads like a yes-or-no value.
- Rename `newTabOpens`, the same kind of name inside `openInNewTab`, to `newTabPromise`.

If finding 11's fix fetches the file directly instead of clicking, `fileArrives` goes away. Then only `fileResponse` is needed there. The tests check the same things either way.

**Why:** The naming rules say to name what a value holds, to put its form in the name where that's unclear, and to reuse words the code already has. `response` and `printPage` are already in this file. The rules keep names that read as statements for yes-or-no values. Playwright's own examples end these waits in `Promise`, as in `newPagePromise`. The new names cost nothing, and the rules welcome small fixes. The `...Promise` part is my addition to the finding.

**Found while deciding:**
- The names, and the matching ones nearby — `browserTests/site.browser.js:185`, `:193-199` and `:255`; `printPage` at `:175`, `response` at `:223`
- `code-clarity` skill — name the contents, keep statement-like names for yes-or-no values, one word per concept — `.claude/skills/code-clarity/SKILL.md:22`, `:24` and `:31`
- Playwright's documentation for `waitForEvent`, version 1.66.1 — its example uses `newPagePromise` and `newPage` — `node_modules/playwright-core/types/types.d.ts:10987`
- Archive — `file` in the test server was renamed to `filePath` because it held a path. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 10
- Trial in a scratch copy, 2026-12-27 — with these names, the 28 runs of the filter, new-tab and Cockatrice tests pass, and so does lint. `npm run format` has to wrap one line
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step, PR 22 (a placeholder description and no comments)

**Agent confidence:** 72 — a written naming rule covers it. The user could find the next lines clear enough to leave the names alone, or prefer the reviewer's wording to `...Promise`.

**From:** clarity, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 8. Should `openInNewTab` be renamed so it doesn't sound like the test itself makes the link open in a new tab?

**Context:** Visitors never see this. On the site, the links to print pages and to other websites open in a new tab, because each link asks for that. The new browser tests click those links and look at the tab that opens.

**Before this change:** The function didn't exist, and no browser test opened a new tab.

**What this change does:** It adds `openInNewTab(page, link)`. The function clicks the link normally, waits for a new tab and returns it. Nine tests use it: three for print pages and six for other websites.

**Issue:** Real, but minor. The tests are right. I took the new-tab setting off the links in a scratch copy, and both tests I ran failed, waiting for a tab that never came. So the tests do prove that the links open new tabs. The name hides that, because "open in new tab" is also what a visitor does with a right-click or Ctrl-click, which works on any link. A reader could think the new tab isn't being checked.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename it to `clickAndWaitForNewTab`, at `browserTests/site.browser.js:254` and where it's called at `:175` and `:185`. The function and the tests work exactly as they do now. Run `npm run format` afterwards, because the call at `:185` gets too long for one line once finding 7's rename is in too.

**Why:** The naming rules say a function's name should say what it does. This one does two things, click and wait, and the wait is what checks the link. The rules also welcome small naming fixes. The main argument for leaving it is that the test names already say "opens … in a new tab from …", and the function is only five lines long.

**Found while deciding:**
- The function and its two callers — `browserTests/site.browser.js:254-258`, `:175` and `:185`
- Trial in a scratch copy, 2026-12-27 — with `target="_blank"` removed from the built links, the two tests I ran ("part 1", and the player print page) timed out waiting for the new tab
- `code-clarity` skill — describe what a function does, and small fixes are welcome — `.claude/skills/code-clarity/SKILL.md:39` and `:8`
- Archive — a browser test's name was changed from "prints" to "shows" because it could mislead about what was checked. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 13
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step, PR 22

**Agent confidence:** 60 — no rule is clearly broken, so this is mostly my judgement of how the name reads. The user could easily find the present name fine.

**From:** clarity, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 9. Should the "Blue cards" and "Rare cards" filter buttons be named in one place for the browser tests, and in what form?

**Context:** On `/stc/card-image-gallery` and `/stc/rankings`, a visitor filters the cards by color and rarity. Pressing a filter turns it on, and pressing it again turns it off. The browser tests do this with the mouse and with the keyboard.

**Before this change:** The two button names were in one place, the shared step `showOnlyBlueRareCards` in `browserTests/siteTest.js`. The browser tests and the screenshot comparison both use it. No browser test turned a filter off.

**What this change does:** The filter test now also turns both filters off and checks that every card is back. To do that, it writes the two button names and the way to find them a second time, in `browserTests/site.browser.js`.

**Issue:** The repeat is real and new, but a mismatch wouldn't go unnoticed. I changed one filter in the shared step only, in a scratch copy, and all eight runs of the filter test failed. The message was "Expected: 273, Received: 103", which doesn't point to the cause. So the cost is a confusing failure, not a missed bug.

**Call:** fix

**Kind:** engineering

**Proposed:** Share how the two buttons are found, instead of either of the reviewer's fixes. In `browserTests/siteTest.js`, add this next to `findShownCards`:

```js
export function findBlueAndRareFilters(page) {
    return {
        blueFilter: page.getByRole("button", { name: "Blue cards", exact: true }),
        rareFilter: page.getByRole("button", { name: "Rare cards", exact: true }),
    };
}
```

- `showOnlyBlueRareCards` gets its two buttons from it.
- The filter test replaces its loop over names with `await press(blueFilter);` and `await press(rareFilter);`.

The tests check the same things, and the names are in one place. `looks/pages.looks.js` needs no change.

**Why:**
- The design rule `one-fact-one-home` says to keep a value two places must agree on in one place. By that rule's own test this is close to "just mess", because the mismatch fails a test, but the fix is only a few lines.
- `findBlinkArchetype`, in the same file, already works this way. It returns the button to press, and the test does the pressing itself, so the test still reads on its own.
- A constant with the two names would leave the button lookup written twice.
- A "turn the filters off" step would have only one user, and it would hide half of what the test does.

**Found while deciding:**
- The two copies — `browserTests/siteTest.js:59` and `:62`, `browserTests/site.browser.js:138-140`
- The function to copy the pattern from — `browserTests/siteTest.js:70-75`
- Design rules — one home for a shared fact, and no shared code for a single user — `.claude/skills/code-design/SKILL.md:69` and `:127`
- Archive — the review that made `showOnlyBlueRareCards` shared it so the filter names had one home. For the archetype it shared only what to look for, to keep the test's presses readable. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-compare-screenshots.md`, entry 6
- Trials in a scratch copy, 2026-12-27 — the mismatch fails as described above. With the proposed code, the filter tests pass on both pages, with the mouse and the keyboard, at both widths, and lint passes
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, PR 22. The roadmap step only asks for the filters to be turned off again

**Agent confidence:** 76 — a design rule and a close past call support one home. The form is my choice, so the user could prefer the plain constant, or leave it because a mismatch already fails.

**From:** design, Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 11. How should the browser test get the Cockatrice file, given that the page tells visitors to right-click and save it?

**Context:** `/stc/downloads` tells visitors to right-click "this link", choose "Save link as..." and save the file. They then load it into Cockatrice, a program for playing card games online.

**Before this change:** No browser test covered this. `src/build.test.js` checks that the page links to `/spaceTheConvergence.xml` and that the file exists.

**What this change does:** The test clicks the link normally, then checks that the file arrives and has a known card in it.

**Issue:** The finding is real but small. A normal click opens the file in the tab instead of saving it, so the visitor leaves the downloads page. The page doesn't ask for that, and the test's name, "gets the file", hides it. The test does check that the right file comes back.

**Call:** fix

**Kind:** engineering

**Proposed:** Save the file for real, which neither the reviewer nor the current test does. Chrome has a shortcut for it: hold Alt and click the link. Playwright can do that and read the saved file:

```js
test("saves the file of cards for Cockatrice from the downloads page", async ({ page }) => {
    await openPage(page, "/stc/downloads");
    const downloadStarts = page.waitForEvent("download");

    await page.getByRole("link", { name: "this link" }).click({ modifiers: ["Alt"] });

    const download = await downloadStarts;
    expect(download.suggestedFilename()).toBe("spaceTheConvergence.xml");
    expect(await readFile(await download.path(), "utf8")).toContain("<name>Karn the Penitent</name>");
});
```

It needs `import { readFile } from "node:fs/promises";` at the top. The page doesn't change. This also removes the `file` and `fileArrives` names in finding 7, so that finding would only be about `otherSite`.

**Why:**
- The test guide says a browser test uses the site "as a visitor would". This one ends with a saved file and the visitor still on the downloads page, as the page's instructions do.
- The reviewer's fix fetches the address without clicking anything. It would work, but it's less like a visitor.
- The test still fails when it should. With the file missing from the built site, the save was cancelled and the test failed.

**Found while deciding:**
- The page's instructions — `src/frontend/pages/stc/downloads/Downloads.jsx:30-34`
- The current test — `browserTests/site.browser.js:176-185`
- The build test — the link is there and its file exists — `src/build.test.js:124-132`
- Roadmap step — "get the file of cards for Cockatrice", which still fits — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`
- Test guide, the browser level — `.claude/skills/test-writing/SKILL.md`, step 2c
- Chrome's help page — Alt and click downloads a link's target on Windows and Linux, and Option and click does on a Mac — https://support.google.com/chrome/answer/157179
- Trial in a copy outside the repo, 2026-12-27 — the Alt-click saved the right file in all 30 repeated runs at both screen sizes, on Linux. The normal click ended at the file's own address. I didn't try it on Windows or a Mac
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (its Cockatrice entries are about the file, not a test), pull request 22 (only a placeholder description)

**Agent confidence:** 78 — a user might find Alt-click too clever and prefer to keep the normal click with a plainer name.

**From:** design, Low, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 12. How should the link tests find their links, so that restyling an arrow doesn't break one and two links with the same words aren't mixed up?

**Context:** Many links on the site start with a decorative arrow, such as "ᐳ LinkedIn" on the About page. On `/darkham/downloads`, two links are both called "campaign cards": one opens a PDF on another site, the other opens a print page on this site.

**Before this change:** No browser test clicked these links.

**What this change does:** Both groups of tests find a link by its exact words. So the LinkedIn entry has to include the arrow, and a new arrow would fail a test about opening a link. The print-page tests also keep only links whose address starts with `/`, with no comment saying why.

**Issue:** The arrow part is real but small. The missing reason isn't a problem. The variable is already called `linkOnThisSite`. When I removed the filter, the test failed at once and listed both "campaign cards" links with their addresses.

**Call:** fix

**Kind:** engineering

**Proposed:** Three parts:
- **LinkedIn:** use `linkName: /LinkedIn/` instead of `"ᐳ LinkedIn"`. The test's name then shows `"/LinkedIn/"`.
- **`exact: true`:** keep it, unlike the reviewer's fix. Finding 3 adds "with bleed", and without `exact` that also matches "with bleed for A4" and "with bleed for Letter". Playwright ignores `exact` for a pattern such as `/LinkedIn/`, so the two work together.
- **Links that share a name:** leave the print-page filter as it is, with no comment. Give the other-site test the matching one, which finding 3's "campaign cards" entry needs:

```js
const linkToAnotherSite = page
    .getByRole("link", { name: linkName, exact: true })
    .and(page.locator('[href^="https://"]'));
```

If finding 3 is turned down, the other-site filter isn't needed. The reviewer's plain `"LinkedIn"` without `exact` would then work too.

**Why:**
- The test guide says a change that only restyles something needs no browser test change. The arrow is only style, and the home-page journeys already leave it out.
- The `code-clarity` skill says to drop a comment when a failing check already explains the problem. Here it does, by naming both links.
- Finding the print links only by address would stop checking the words a visitor clicks.

**Found while deciding:**
- The exact names and the print-page filter — `browserTests/site.browser.js:74`, `:157`, `:170`
- The two "campaign cards" links — `src/frontend/pages/darkham/downloads/Downloads.jsx:74-79`, `:93-95`
- The three "with bleed" links — `src/frontend/pages/twoa/downloads/Downloads.jsx:75-93`
- The arrow is typed into each link's text — `src/frontend/pages/about/About.jsx:58-60`
- Comment rules, "No tool already stops the bug" — `.claude/skills/code-clarity/SKILL.md:97`
- Test guide — moving or restyling needs no browser test — `.claude/skills/test-writing/SKILL.md`, step 2c
- Playwright's docs — names match on part of the text by default, and `exact` is ignored for a pattern — https://playwright.dev/docs/api/class-page#page-get-by-role
- Trial in a copy outside the repo, 2026-12-27 — without `exact`, "with bleed" failed. Without the filter, "campaign cards" failed. With this and findings 3 and 11, all 98 browser tests, lint and the format check passed
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, the changelog, pull request 22 (only a placeholder description)

**Agent confidence:** 80 — the skills' rules cover the arrow and the comment. What's left is taste: a user might mind `"/LinkedIn/"` in a test's name more than the arrow.

**From:** design, Low, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 13. Should the home-page journeys be grouped by project, so each project's first click is written once?

**Context:** Visitors never see this. From the home page, a visitor picks a project, then follows a link on that project's page to its cards, rules or downloads. The browser tests follow each of those routes, clicking the links a visitor would.

**Before this change:** No browser test followed the links on the pages like this. The tests used the menus instead.

**What this change does:** It adds `JOURNEYS_FROM_THE_HOME_PAGE`, a list of eight journeys. Seven have two clicks, and one, "About me", has a single click. A seven-line loop makes one test from each. The click on "Space the Convergence" is written three times, and the other two projects' clicks twice each.

**Issue:** The repeat is there, but it costs little. If a project's link on the home page is renamed, someone edits two or three neighbouring lines. If they miss one, that test fails on the missing link and its name says which journey it was. Nothing can go wrong quietly.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. Each journey stays written out in full, from the first click to the last page, and the tests work as they do now.

**Why:**
- The test guide defines a journey as running "from the first click to what's shown". Each entry in the list is exactly that.
- The same guide says not to over-abstract, because "a test should be readable on its own". Grouping would shorten the list, but the loop would then have to build each journey from the groups.
- "About me" has no second click, so it would need its own case or an empty list.
- The design rules put up with a few repeated lines unless copies drifting apart would cause a bug. Here a wrong copy just fails its test.

**Found while deciding:**
- The list and the loop — `browserTests/site.browser.js:28-58` and `:158-167`
- What the owner asked for, from the review brief — a test for each journey that has none, kept to journeys
- Test guide — what a journey is, and keeping tests readable — `.claude/skills/test-writing/SKILL.md:71` and `:84`
- Design rule `one-fact-one-home` — its test is whether copies drifting apart would cause a bug or just mess — `.claude/skills/code-design/SKILL.md:69`
- Archive — an earlier review left the menu links listed in two test files, partly because working out a route from a shared list would put logic in the test. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 17
- Evidence for grouping: the test guide also says to avoid copied setup, but it means using one loop for similar cases, which this already does — `.claude/skills/test-writing/SKILL.md`, step 2d
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, PR 22

**Agent confidence:** 78 — the test guide's own definition of a journey fits the list as written. A user who dislikes the length could still prefer the grouped version.

**From:** design, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no
