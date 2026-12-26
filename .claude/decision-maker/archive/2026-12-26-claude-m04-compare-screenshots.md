# claude/m04-compare-screenshots · 2026-12-26

Scope: uncommitted

## 2. When a printed page differs, how should the owner be shown what changed: as two whole PDFs, as pictures of the pages that differ, or as pictures with the changes marked?

**Context:** Three pages of the site are made to be printed. An update to a package could move where their pages break, so a card is cut or lands on another sheet. The security check compares these pages twice: as long screenshots in print style, and as A4 PDFs. When only the look differs, the owner can say yes in the session, and that publishes the site.

**Before this change:** There were no screenshots or PDFs. Any changed built file left the update for the owner to merge on GitHub.

**What this change does:** For a screenshot that differs, it draws one picture with before and after side by side and the changes in magenta boxes. For a PDF that differs, it copies both files with nothing marked and doesn't say which page changed.

**Issue:** Real, and introduced by this change.
- `/stc/print-and-play` prints as 77 A4 pages (22 MB) and the two-player scenario cards as 91. Finding one moved page break by eye isn't realistic.
- It matters only sometimes. A change to how the print page looks also shows in the print screenshots, which are marked. The PDF is the only sign when just the page breaks move.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the scripts as they are, and have the session turn the differing PDFs into pictures. In the skill:
1. For each pair of PDFs in `<work>/pictures`, run `pdftoppm -r 96 -png` on both, into a new folder outside `<work>/compared`.
2. Compare the pages by number with `cmp`.
3. Send the before and after pictures of the first page that differs. Say its number, how many pages differ, and what changed. Pages after a moved break usually differ too, so the first one shows the cause.
4. Send both PDFs as well, because the yes covers the whole document.
5. If no page picture differs, say that the PDFs differ in something that doesn't show. If `pdftoppm` isn't there, send the PDFs and say the page couldn't be found.

Also add to the PDF bullet in the step's "Additional information": "The changes in a PDF aren't marked. The session shows the first page that differs."

The owner would then see "page 12, before and after" instead of two 77-page files. The approval code still comes from the whole PDFs, so nothing gets past it.

If the user wants marking too, `drawDifferences` in `siteComparison.js` could make the page pictures and pass them to the drawing script. That's more code for a rare case.

**Why:**
- The step wants the owner to see what changed before saying yes. Two unmarked PDFs don't do that.
- `pdftoppm` can't go inside the closed-off copy as the reviewer suggests. I tried it, and it refused: on this machine it sets up its own closed-off space, which can't be made inside ours. Run normally, that same protection keeps the PDF away from the session's files, so the session can use it on a PDF made from an update.
- It's fast enough: 18 seconds for 77 pages, only when a PDF differs.
- Adding a PDF package to the site would give the security check one more package to watch.

Settling for unmarked pages is my judgement of what's worth building.

**Found while deciding:**
- PDFs are copied and only screenshots are drawn on — `looks/drawDifferences.js:14-28`
- Criterion: a screenshot that differs is shown side by side with the changed part marked — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`, "Acceptance criteria"
- The same file says PDFs are compared because a screenshot doesn't show page breaks — "Additional information"
- My test, 2026-12-26: `pdftoppm` through `runSealed.py` stopped with "could not set up the sandbox that keeps a PDF away from this session's files"
- My test, 2026-12-26: outside the closed-off copy it drew all 77 pages at 96 dpi in 18 seconds. Two PDFs of the same page gave 77 identical pictures, so comparing them works
- Rule: packages' code runs only in the closed-off copy. `pdftoppm` is the machine's own program, not a package — `securityCheck/CLAUDE.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, `docs/roadmap/backlog.md`. The branch has no pull request

**Agent confidence:** 68 — if the user reads "with the changed part marked" as covering printed pages, they'd want the marking built.

**From:** correctness-reviewer, medium, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 3. When an update changes words or files as well as how pages look, should the session still show the owner the screenshots, even though they can't say yes there?

**Context:** The security check sorts differences into two kinds: what's on the pages (words, links, pictures, files) and how they look. If only the look differs, the owner can say yes in the session. If anything else differs, they decide on GitHub. Merging there publishes the site.

**Before this change:** There were no screenshots. The pull request listed the built files that differ.

**What this change does:** It draws before and after pictures whenever a screenshot differs, including in this mixed case. But the skill sends them only "when step 4 gave a code", and there's a code only when nothing but the look differs.

**Issue:** Real, and introduced by this change. In the mixed case the pictures sit in `<work>/pictures` and the owner never hears of them. They'd decide on the bigger kind of change with less to go on. GitHub can't show the pictures either, because they aren't kept in the repo.

**Call:** fix

**Kind:** engineering

**Proposed:** Split the last section of the skill in two: showing pictures whenever there are any, and asking only when there's a code. This wording also covers findings 2 and 4:

> ### When step 4 listed screenshots that differ
>
> Do this whether or not it gave a code. The pictures are in `<work>/pictures`, and each shows before and after side by side, with the changed parts in magenta boxes.
>
> 1. Send the first picture of each page that differs with `SendUserFile`, and say in words what changed. A long page is in numbered parts.
> 2. Then send all the rest, in one zip file if there are more than about ten. Say how many there are for each page. Say that a part only moved only if you've looked at it.
> 3. For a pair of PDFs: *(finding 2's steps)*
>
> ### When step 4 gave a code for the differences
>
> *(the existing text from "Only the screenshots differ" on, without the sending step)*

Two small additions:
- When there's no code, say in the report that the owner merges on GitHub, and don't ask for a yes.
- In step 6.4, have the pull request's description say that the pictures are in the session.

The owner would then see the pictures in both cases. Who can merge, and how, stays the same.

**Why:**
- The criterion says that when a screenshot differs, the session shows the owner the ones that differ. It makes no exception for other differences.
- The next criterion limits what a yes covers, not what's shown.
- The script already draws the pictures in this case and prints where they are, so not sending them looks like an oversight.

**Found while deciding:**
- Criteria: "When a screenshot differs, the session shows the owner only the ones that differ", then "The owner's yes covers only screenshots and printed pages" — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`
- Changelog, 2026-12-26: Claude settled what a yes covers. It says nothing about hiding pictures — `docs/roadmap/changelog/2026-12-26-what-a-yes-covers.md`
- Pictures are drawn whenever a screenshot differs — `securityCheck/siteComparison.js:28`
- The folder is printed whenever a screenshot differs, and the code only when nothing else does — `securityCheck/testUpdate.js`, `printComparison`
- The skill sends pictures only when there's a code — `.claude/skills/security-check/SKILL.md:171-175`
- The pictures always match the update last tested, because each run clears the old ones — `securityCheck/testRecord.js`, `testUpdateAndSaveRecord`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive. The branch has no pull request

**Agent confidence:** 88 — the criterion covers this directly. Only a wish for shorter reports would change it.

**From:** docs-reviewer, medium, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 4. When a small move near the top of a long page makes every part below it differ, how should the session show the owner so many pictures?

**Context:** Some pages are very long, so each is photographed in parts 2,000 px tall, and part 5 is compared with part 5. If something near the top grows by 1 px, everything below shifts and nearly every later part differs. The owner gets a picture for each before being asked for a yes that publishes the site.

**Before this change:** There were no screenshots.

**What this change does:** It draws a picture for every part that differs, and the skill sends every one, in no set order.

**Issue:** Real, introduced by this change, and larger than reported.
- `/stc/print-and-play` is 114 parts on a phone, not 75. It's about 227,000 px tall, so the step's "about 150,000 px" is wrong too.
- There are 543 parts in all. The menu is at the top of most pages, so a 1 px change in it could make most of them differ.
- The one picture that explains the change would be lost among hundreds.

It happens only when an update moves something, which should be uncommon for security fixes.

**Call:** fix

**Kind:** engineering

**Proposed:** Change only the skill, as in the wording under finding 3:
- Send the first differing part of each page first, with what changed in words.
- Then send all the rest, zipped if there are more than about ten, with a count for each page.
- Say that later parts only moved if the session has looked at them. Otherwise say only that they differ.

Every part stays in the comparison and in the approval code. Also correct the height in the step to "about 227,000 px tall at 390 px wide".

For a 1 px move on one long page, the owner would see one marked picture, a line such as "113 later parts also differ", and a zip with the rest. If the menu moved on every page, it would be at most 45 first pictures.

**Why:**
- The step says a yes covers only the differences shown. Sending just the first part, as the reviewer's fix could be read, would let a yes cover pictures the owner never got. Sending the rest afterwards keeps that true.
- Leading with the first part is safe. There's a code only when words, links, pictures and files are all the same, so later parts can differ only in how they look.
- Teaching the comparison to line up shifted parts would be real code for an uncommon case. It could also hide a change by mistake, in the part that decides what gets published.

The zip and the limit of about ten are my judgement.

**Found while deciding:**
- Pages are cut at fixed heights — `looks/pages.looks.js:104-111`. Files are compared by name — `looks/siteDifferences.js`, `compareFiles`
- The screenshots already taken in `build/looks/main`, counted 2026-12-26: 543 parts from 45 page views. On a phone, `/stc/print-and-play` is 114 parts and the scenario print page 125
- Criteria: "A yes covers only the differences shown", and the session shows the ones that differ — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`
- The code covers every differing file — `securityCheck/siteComparison.js`, `getApprovalCode`
- The skill says to send every file — `.claude/skills/security-check/SKILL.md:175`
- Not checked: whether `SendUserFile` limits how many files it sends, or how large they can be
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, `docs/roadmap/backlog.md`. The branch has no pull request

**Agent confidence:** 74 — the criterion settles that everything must be shown, but the order and the zip are my choice. If the owner reads these on a phone, a zip may be awkward, and plain pictures in order might suit them better.

**From:** design-reviewer, low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 5. Should `npm run test:looks` and the security check share one function that compares `main` with itself, then with the changes?

**Context:** Visitors never see this. Two tools compare how the site looks before and after a change. `npm run test:looks` is run by hand on ordinary work. The security check uses the same kind of comparison to decide whether it may publish a package update. Both first compare `main` with itself, because screenshots that vary without any change can't show what a change did.

**Before this change:** Neither comparison existed. The security check only compared built files.

**What this change does:** It writes the rule in two places. `looks/compareWithMain.js` has it for `test:looks`, mixed in with taking the screenshots and printing the result. `compareSavedSites` in `securityCheck/siteComparison.js` has it for the security check. `printDifferences`, five lines, is the same in both `compareWithMain.js` and `testUpdate.js`.

**Issue:** The repeat is real. Someone who changes when a comparison "can't be trusted" has to find both copies. Tests cover only the security check's copy, so a mistake in the `test:looks` copy would go unnoticed.

**Call:** fix

**Kind:** engineering

**Proposed:** Put the rule in one function in `looks/siteDifferences.js`, which both tools already import from:

```js
export function findTrustedDifferences({ main, mainAgain, changed }) {
    const differencesInMain = Object.values(findDifferences(main, mainAgain)).flat();
    if (differencesInMain.length > 0) {
        return { differencesInMain, contentDifferences: [], lookDifferences: [] };
    }
    return { differencesInMain, ...findDifferences(main, changed) };
}
```

- Call it from `compareSavedSites` and from `compareWithMain`, and delete `listAll`.
- Leave the "same files, so stop" check in each caller. It decides whether to take screenshots at all, so it has to come first.
- Export `printDifferences` from `looks/siteDifferences.js` too, and delete both copies. It can't come from `compareWithMain.js`, because importing that file runs the comparison.

`test:looks` would then take all three sets of screenshots before comparing. What it prints stays the same. The security check works exactly as now.

**Why:**
- The step states this as one rule: compare `main` with itself first, and don't blame the change if that differs. `one-fact-one-home` keeps such a rule in one place, however few copies there are.
- Sharing puts the `test:looks` version under the tests the security check already has.
- The cost is small. The third set takes about 30 seconds, and it's wasted only when `main` doesn't match itself.
- `printDifferences` alone wouldn't be worth sharing, because `second-consumer` puts up with a second copy of similar logic. It's free once the two files share the rest.

**Found while deciding:**
- The two copies of the rule — `looks/compareWithMain.js:23-36`, `securityCheck/siteComparison.js:36-51`
- The two copies of the printing — `looks/compareWithMain.js:79-83`, `securityCheck/testUpdate.js:48-52`
- The step, "Acceptance criteria" — one rule for both uses — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`
- Design rules — a fact two places must agree on has one home, and similar logic can wait for a third use — `.claude/skills/code-design/SKILL.md:69` and `:127`
- Tests — the "`main`'s screenshots don't match each other" case is tested only through the security check — `securityCheck/siteChecks.test.js:195`
- Security check rules — its scripts may not load packages from this repo. `looks/siteDifferences.js` loads none, so it's a safe home — `securityCheck/CLAUDE.md`
- Past call to make one function when every caller had to repeat the same safety steps. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-merge-by-itself.md`, entry 9
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history, the GitHub API (no PR for this branch yet)

**Agent confidence:** 78 — a written design rule covers this. The user could prefer two copies to the wasted 30 seconds, or another name for the function.

**From:** design-reviewer, medium, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 6. Should the browser tests and the screenshots share the steps that filter cards, open an archetype and check the two-player print page?

**Context:** Visitors never see this. The browser tests use the site as a visitor would, and run before every publish. The screenshots script does some of the same things to put a page in the right state, such as turning on two filters. It runs only by hand or inside the security check. This is decided together with finding 7.

**Before this change:** Only the browser tests had these steps, in `browserTests/site.browser.js`.

**What this change does:** `looks/pages.looks.js` repeats three of them: the blue and rare filters, opening the "Blink" archetype, and the count of two "Food" cards.

**Issue:** The repeat is real. If a filter's name changes, `npm run test:browser` fails and gets fixed. Nothing makes anyone fix the screenshots' copy. The next security check that needs screenshots would then stop with "The screenshots of main couldn't be taken", so a security update would wait on an unrelated mistake. The check's own rules forbid it to edit the script to get past that.

**Call:** fix

**Kind:** engineering

**Proposed:** Move the shared steps into `browserTests/siteTest.js`, which both files already import from:
- `showOnlyBlueRareCards(page, press)` presses both filters and waits for the count to drop each time. The browser tests pass their mouse or keyboard `press`. The screenshots pass `(control) => control.click()`.
- `findBlinkArchetype(page)` returns `{ button, description }`. The browser test also closes the archetype, so sharing only what to look for keeps its presses and checks readable in the test.
- `expectSuppliesForTwoPlayers(page)` checks two "Food" and four "Bandage" cards. The browser test and the screenshots both call it.

The browser tests keep their names and still check everything they check now. A renamed filter then fails the browser tests, and fixing it there fixes the screenshots too.

`waitForQuotation` stays in `looks/pages.looks.js`, because no browser test looks at the quote. If its class were renamed, only the screenshots would fail.

**Why:**
- `one-fact-one-home` asks whether copies that drift apart cause a bug or just mess. Here they stop the security check from doing its job, and nothing warns earlier.
- An earlier review left the menu links repeated in two test files, but that case was different. Those lists held different things, and both ran in the regular checks. These steps are the same, and one copy is outside the checks.
- Passing `press` in isn't the caller flag that `no-caller-flags` warns about. It leaves the part that differs with the callers, which is what that rule recommends.
- The browser tests step is finished, but this change already edits `siteTest.js`, and no test changes what it checks.

**Found while deciding:**
- The repeated steps — `looks/pages.looks.js:26` and `:80-93`, `browserTests/site.browser.js:52-60`, `:69-74` and `:96`
- The security check stops when screenshots can't be taken — `securityCheck/siteComparison.js:91` and `:113-118`
- Security check rules — never change a script to make an update pass, and report screenshots that can't be taken as the check's own problem — `.claude/skills/security-check/SKILL.md`, "Rules" and step 4
- Design rules — `.claude/skills/code-design/SKILL.md:69`, `:127` and `:133`
- Test guide — use shared helpers, but keep each test readable on its own — `.claude/skills/test-writing/SKILL.md`, step 2d
- Past call to leave the menu links repeated. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 17
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history, comments on the browser tests PR (none)

**Agent confidence:** 72 — the harm is specific and the rule fits. Someone who puts readable tests first could share only the button names, or leave it.

**From:** design-reviewer, medium, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 7. When one page can't be photographed, should `npm run test:looks` stop, or say so and still compare the rest?

**Context:** Visitors never see this. `npm run test:looks` helps whoever is changing the site to see that nothing else moved. A few pages need a step first, such as pressing the "Blue cards" filter, and the script finds it by its words. This is decided together with finding 6.

**Before this change:** The command didn't exist.

**What this change does:** One script takes the screenshots of both sites: `main`, and the site with the changes. If any page's step fails, the whole command stops with an error, and no page is compared.

**Issue:** The finding is real. If a change renames a filter, no wording in the script suits both sites, so one of them always fails. Playwright's output names the page that failed, but the comparison of every other page is lost. It's rare, because only a few words matter. The security check isn't affected, because its two sites have the same words.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep finding things by their words, and let `test:looks` carry on past a page that fails:
- In `takeLooks` in `looks/compareWithMain.js`, don't stop when Playwright reports a failure. Print something like "Some pages of main couldn't be taken, so they aren't compared properly. The errors above say which.", set the exit code to 1, and go on.
- A page taken on only one site then shows up as "added" or "removed", with "Before: not there" or "After: not there" in the picture. The comparison already handles both.
- Set `use: { actionTimeout: 30_000 }` in `looks/playwright.config.js`. Without it, a click on a button that isn't there waits for the test's whole two minutes, on each set of screenshots.
- Leave the security check as strict as it is. Its two sites would fail in the same way, so neither would have the page, and that would read as "no difference". Add a line to `securityCheck/CLAUDE.md` saying that it must stop when any page can't be taken.

**Why:**
- The step says the command "also helps with ordinary changes", and changing a word is an ordinary change. Losing every comparison over one renamed button defeats that.
- The other fix, finding buttons by their place or class, breaks when the layout changes instead. It also works against finding 6: the browser tests should find a button by its name, as a screen reader does, and that's what keeps the shared steps correct.

**Found while deciding:**
- A failed run stops the command — `looks/compareWithMain.js:63-73`
- A file on only one side is listed as "added" or "removed", and drawn as "not there" — `looks/siteDifferences.js:60-73`, `looks/drawDifferences.js:62-63`
- The security check stops on any failure — `securityCheck/siteComparison.js:113-118`
- The step — also for ordinary changes, to see that nothing else moved — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`, "Additional information"
- Playwright's documentation — a click has no time limit of its own by default, so the test's limit applies — https://playwright.dev/docs/test-timeouts
- Tried 2026-12-26 — combining two Playwright configs keeps the browser setting from the first and adds the time limit from the second, so the new line doesn't lose the cloud session's browser path
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, git history

I didn't run the changed command, because I was told not to run browser tests.

**Agent confidence:** 62 — the purpose points this way, but nothing written covers it. It's low severity and rare, so leaving it is reasonable, since the error already names the page.

**From:** correctness-reviewer, low, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 8. Should `npm run test:looks` compare your changes with the newest `main`, or with `main` as it was when your branch last took it in?

**Context:** Visitors never see this. In a cloud session, work happens on a branch while other pull requests may be merged into `main`. `npm run test:looks` shows whoever is working whether anything moved that shouldn't have.

**Before this change:** The command didn't exist.

**What this change does:** It downloads the newest `main`, builds it, and compares it with the files you have now.

**Issue:** The finding is real. If `main` has moved since the branch started, other people's changes show up as differences you made, and the wrong way round: their new version is "Before" and the old one is "After". Being behind is normal here, because the `open-pr` skill says not to merge `main` in unless there's a conflict.

**Call:** fix

**Kind:** engineering

**Proposed:** Build the commit where the branch and `main` last met:
- After the `git fetch` in `looks/compareWithMain.js`, find that commit with `git merge-base HEAD FETCH_HEAD`, and give it to `git archive` in place of `FETCH_HEAD`.
- Rename `buildNewestMain` to `buildMainWithoutChanges`, or something like it.
- In the root `CLAUDE.md`, replace "on the newest `main` and with your changes" with "on `main` and with your changes", and add "It uses `main` as it was when your branch last took it in."

The differences are then only yours, committed or not. When the branch is up to date, the result is the same as now. In a local session that commits to `main`, it still compares with what was last pushed. It won't show how your changes look together with newer ones on `main`. Merging `main` in first shows that.

The security check doesn't change. It works from the newest `main`, and refuses to merge if `main` has moved.

**Why:**
- The step says "on `main` and with the changes", and gives the purpose as seeing "that nothing else on the site moved". Someone else's merged work defeats that.
- This repo already reads a branch's changes this way. `review-changes` starts from the same commit, and `open-pr` describes the same difference.
- Printing a warning would leave the reader to work out which differences are theirs.

"Newest" comes only from the function's name and a sentence in `CLAUDE.md`, both written in this change. The step doesn't ask for it.

**Found while deciding:**
- What it builds now — `looks/compareWithMain.js:53-61`
- The step — "on `main` and with the changes", and the purpose — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`
- The sentence that says "newest" — `CLAUDE.md:59`
- `open-pr` skill — don't merge `main` in without a conflict, and describe `origin/main...HEAD` — `.claude/skills/open-pr/SKILL.md:50` and `:106`
- `review-changes` skill — uses the same commit as the starting point — `.claude/skills/review-changes/SKILL.md:73`
- Local sessions commit straight to `main` and push later — `CLAUDE.md:70`
- Tried 2026-12-26 — cloud sessions have only part of the history, but the command found the right commit in this one. A branch that started before the downloaded history would stop with an error, which is unlikely
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive

**Agent confidence:** 85 — the stated purpose and the repo's own habits agree. It would change if the user wants to see how the changes look together with the newest `main`.

**From:** correctness-reviewer, low, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 9. Should the comparison code use "look", "screenshot" and "picture" for one thing each, and drop "photograph"?

**Context:** Visitors never see this. For each page, the comparison saves screenshots and the page's HTML, and a PDF for the pages meant for printing. It then draws the differences side by side. The code needs separate names for what's saved and what's drawn, and the site has pictures of its own too.

**Before this change:** None of this code existed.

**What this change does:** It mostly uses "look" for everything saved from a page: the `looks` folder, `LOOKS_FOLDER`, `saveLooks`, `takeLooks` and `test:looks`. The security check calls the same job "photograph". "Picture" sometimes means a saved screenshot and sometimes the before and after drawing.

**Issue:** The finding is real, but smaller than reported.
- `photographSites` and `buildAndPhotographSites` name the same job as `takeLooks`.
- `isPicture` also says yes to PDFs, so its name is wrong.
- "Look" as the word for everything saved is consistent, and the planned command name, `test:looks`, uses it. The folder holding HTML and PDFs isn't a problem.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep "look" for everything saved from a page, and "picture" for the before and after drawings. Then change only what breaks that:
- `photographSites` to `takeLooks`, and `buildAndPhotographSites` to `buildSitesAndTakeLooks`, in `securityCheck/siteComparison.js` and `securityCheck/testRecord.js`.
- `isPicture` to `isScreenshotOrPdf`, in `looks/siteDifferences.js`.
- "the picture of main" and "the picture of the update" to "the look of main" and "the look of the update", in two test names in `securityCheck/siteChecks.test.js`.
- "a very tall picture" to "a very tall screenshot", in the comment in `looks/pages.looks.js`.

Leave these alone:
- Printed messages, the skill and `CLAUDE.md`, which say "screenshots" to people. That's the plainer word.
- `getPicturesFolder` and the `pictures` folder, which hold the drawings.
- `expectPicturesToLoadWhileScrolling`, which was there before and is about the site's own pictures.

Nothing would work differently.

**Why:**
- The `code-clarity` skill asks for one word for each idea and one idea for each word, and says to raise it even when each use can be defended.
- The names are new and used in few places, so renaming costs least now.
- If finding 5 is also fixed, `siteDifferences.js` and `siteComparison.js` are being edited anyway.

**Found while deciding:**
- "Photograph" for the same job — `securityCheck/siteComparison.js:19`, `:26` and `:76`, `securityCheck/testRecord.js:6` and `:24`, compared with `looks/compareWithMain.js:63`
- `isPicture` returns true for anything that isn't HTML — `looks/siteDifferences.js:56-58`
- Everything saved goes in one folder — `looks/pages.looks.js:61-66` and `:95-112`
- Clarity rules — one word per concept, and one concept per word — `.claude/skills/code-clarity/SKILL.md:31-32`
- The step — names the command `npm run test:looks`, and uses "screenshots" when it talks to people — `docs/roadmap/m04-secure-packages/x-05-compare-screenshots.md`
- Past call to rename two pairs of files whose names were easy to mix up. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-merge-by-itself.md`, entry 10
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history

**Agent confidence:** 78 — a written clarity rule covers this and the change is cheap. The user might pick other names.

**From:** clarity-reviewer, medium, confidence 65

**User's call:** auto-accepted

**Learned:** no
