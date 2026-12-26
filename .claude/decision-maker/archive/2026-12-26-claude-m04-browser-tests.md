# claude/m04-browser-tests · 2026-12-26

Scope: uncommitted

## 8. Should the browser tests find out in another way that a page is ready, or keep the current wait and explain itself better when it fails?

**Context:** Visitors see nothing of this. The built pages arrive as finished HTML, so their buttons are visible before React has started and made them work. The browser tests press those buttons, so they first have to wait for React. `openPage` in `browserTests/siteTest.js` does that wait, and every test uses it.

**Before this change:** The repo had no browser tests, so nothing had to wait.

**What this change does:** `waitForScriptsToTakeOver` waits until `<main>` has a property whose name starts with `__reactProps`. React puts that on each element it takes over. A comment says why the wait is needed. Nothing says that the name is React's own and undocumented.

**Issue:** The finding is real.
- **What happens:** I looked for a different name in a copy, to act out a rename. The test waited until its time limit and failed with "page.waitForFunction: Test timeout … exceeded". It showed the line of code, but not that the site might be fine.
- **When it matters:** Step 03 runs these tests on package updates and leaves out an update that fails here but passes on `main`. A rename would hold back a harmless React update, possibly a security fix.
- **How likely it is:** Low, but it has happened. The name was `__reactEventHandlers` in React 16. It has been `__reactProps` in the versions I checked since: 17, 18 and the 19.3.1 used here.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the wait and improve only its failure:
- Give `waitForFunction` its own limit of 30 seconds, which is shorter than the 60 seconds a whole test gets.
- When it fails, throw an error that names the page and both possible causes, with the original error as its `cause`. For example: `React didn't take over <address>, or it renamed "__reactProps", its own undocumented key that this wait looks for`.
- Leave the comment as it is. The message now says the rest.

The tests would pass and fail in the same cases as now. A rename would be recognisable from the first failure.

**Why:** The wait is needed, and I found no better signal.
- Playwright's docs suggest keeping controls disabled until React starts. That would change the site for the tests' sake, and controls would stay dead for a visitor whose scripts fail.
- A marker added to the site only for the tests goes against the spirit of the `no-split-for-tests` rule.

The `code-clarity` skill says an error message should name what failed, tell causes apart and give the next step. It also says to drop a comment when a failing check explains the problem, so the message is a better place than the comment.

The two causes are easy to tell apart. In a copy, I removed the site's main script. The new message appeared, followed by the list of browser errors naming the missing file. With only a rename, that list didn't appear.

**Found while deciding:**
- The wait, and its use in every test — `browserTests/siteTest.js:38-42`, `:59-64`
- Step 03 — a check that fails is run on `main` too, to see whether the update is to blame. The session never changes a test to make an update pass — `docs/roadmap/m04-secure-packages/x-03-security-check.md:25`
- React's published code — the older name in 16.14.0, the current one in 17.0.2, 18.3.1 and 19.3.1 — https://registry.npmjs.org/react-dom/-/react-dom-16.14.0.tgz, https://registry.npmjs.org/react-dom/-/react-dom-17.0.2.tgz, `node_modules/react-dom/cjs/react-dom-client.production.js:1011`
- Playwright docs — a click before React has started does nothing, and the suggested fix is in the site — https://playwright.dev/docs/navigations
- `code-clarity` skill, "Error and log messages" and "No tool already stops the bug" — `.claude/skills/code-clarity/SKILL.md:97`
- Trial in a copy outside the repo, 2026-12-26 — with this change and the one in 18 and 19, all 56 tests passed. The acted-out rename gave the new message
- Checked with nothing relevant: `principles.md` (empty), `context.md`, the archive, the changelog, git history (the files are new), the GitHub API (no PR for this branch)

**Agent confidence:** 85 — the rule on error messages covers this. A public signal from React that a page is ready would change the call; I know of none.

**From:** design (also test), Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 9. Should a test check that turning a filter off brings the hidden cards back, and if so, in the browser tests or in the faster page tests?

**Context:** On `/stc/card-image-gallery` and `/stc/rankings`, a visitor filters the Space the Convergence cards by color and rarity. Pressing a filter button turns it on, and pressing it again turns it off. One small function, `toggleFilter` in `src/frontend/components/CardFilters.jsx`, does both on both pages.

**Before this change:** Turning a filter off worked, but no test checked it. `CardFilters.test.jsx` tests which cards each filter keeps. The page test in `src/pages.test.jsx` turns on "Blue cards" and "Mythic cards", and stops there.

**What this change does:** It adds browser tests that open the built site in Chromium. On both pages they turn on "Blue cards" and "Rare cards", with the mouse and with the keyboard, then check that fewer cards are left and their pictures load. They don't turn a filter off. `toggleFilter` isn't changed.

**Issue:** The gap is real. In a copy of the work, I broke `toggleFilter` so a filter could never be turned off. All 244 existing tests and all 56 browser tests still passed. A visitor would have to reload the page to get the cards back. The code is right today, so this only matters if someone breaks it later. The gap is older than this change, but this step sets out to try each thing a visitor can do.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one page test to `src/pages.test.jsx`, next to "shows every card at %s before a filter is on". Leave the browser test as it is.
- Name it "shows every card at %s again once its filters are off", and run it for both pages.
- Turn on "Blue cards" and "Rare cards", turn both off again, then expect every card in the set to be shown.

Visitors see no difference. If the user would rather have it in the browser test, the reviewer's fix also works.

**Why:**
- The test guide says to put each case at the cheapest level that would catch the bug, and that browser tests only cover what a page test can't see. A page test can see this one.
- The browser tests already prove that these buttons respond to the mouse and the keyboard. Turning a filter off uses the same buttons.
- The argument for the browser test is the step's own words, "try each thing a visitor can do once". But the step spells out "open and close" for archetypes and only "filter" for cards, so it doesn't clearly ask for this.

**Found while deciding:**
- The step — lists filtering by color and rarity, and leaves exact results to the tests in `src/` — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`, "Acceptance criteria"
- Test guide — cheapest level first, and browser tests only for what a page test can't see — `.claude/skills/test-writing/SKILL.md:58` and `:97`
- The code — one function turns filters on and off — `src/frontend/components/CardFilters.jsx:43-45`
- The existing tests — none presses a filter twice — `src/pages.test.jsx:205-224`, `src/frontend/components/CardFilters.test.jsx`
- Trial in a copy outside the repo, 2026-12-26 — with the broken function, the proposed page test failed on both pages, and the reviewer's browser version failed in all 8 runs. With the right function, both versions passed.
- Archive — an earlier review found the filter buttons under-tested and added a fast test of every filter, keeping the page test small. It was auto-accepted, so it doesn't show the user's own view — `.claude/decision-maker/archive/2026-12-23-claude-m02-accessibility.md`, entry 5
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the backlog. The branch has no PR.

**Agent confidence:** 74 — the gap is proven and the test guide covers where the test goes. The user could prefer it in the browser test, to match how archetypes are opened and closed there, or see the unchanged code as low enough risk to skip.

**From:** test, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 10. Should the `file` parameters in the test server be renamed to say they hold a path?

**Context:** Visitors never see this. `browserTests/siteServer.js` is a small web server, used only by the new browser tests. It serves the built site the way GitHub Pages does. For each request it works out which file on disk to send.

**Before this change:** The file didn't exist.

**What this change does:** It adds the server. The place on disk is called `requestedPath` in one line and `file` in the rest: `answerLikeGitHubPages`, `sendFile`, `isFolder` and `isFile`.

**Issue:** Real, but small. All of these are text holding a path. `isFolder(file)` is the least clear, because it's called with `requestedPath`, which is often a folder. The code works correctly.

**Call:** fix

**Kind:** engineering

**Proposed:** In `browserTests/siteServer.js`:
- Rename `file` to `filePath` in `answerLikeGitHubPages`, `sendFile` and `isFile`.
- Rename it to `folderPath` in `isFolder`, so that function no longer calls a folder a file.

The server behaves the same. Leave older code alone, such as `src/build.test.js:158`, which also calls a path `file`.

**Why:** The naming rules say to put a value's form in its name where it could be unclear, and that small naming fixes are welcome. `requestedPath`, five lines above, already does this. The main argument for leaving it is that older code uses `file` for a path. That code doesn't have a `...Path` name beside it, or a folder check that takes a `file`.

**Found while deciding:**
- The names — `browserTests/siteServer.js:34`, `:39-41`, `:47-57`
- `code-clarity` skill, "Naming variables" — put the shape in the name where it could be ambiguous, and "Nitpicks are welcome" — `.claude/skills/code-clarity/SKILL.md`
- Older code that calls a path `file` — `src/build.test.js:158`, `checkLinks.js:36`
- Past naming calls, all to rename: `address` in `CanonicalLink`, and the local variable `linkedAddresses`. Both were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-deploy.md`, entry 6, and `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads-2.md`, entry 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step, git history (the file is new), PR (none for this branch yet)

**Agent confidence:** 72 — a written rule covers it. The user could find `file` clear enough in a 58-line file, since older code uses it the same way.

**From:** clarity, Medium, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 11. What should the list that says what to look for on each page be called, now that `PAGE_CONTENTS` suggests it holds the pages' content?

**Context:** Visitors see nothing of this. The browser tests open each of the site's 17 pages and check that it shows its own title and content. To check the content, they look for one thing on the page, such as the heading "Rules FAQ" on `/stc/faq`.

**Before this change:** There were no browser tests and no such list.

**What this change does:** It adds `PAGE_CONTENTS` in `browserTests/site.browser.js`. For each address, it holds the role and name of the one element to look for. The function `expectPage` reads it.

**Issue:** The finding is real but small. Each entry is one heading or picture, not the page's contents. A reader has to open `expectPage` to learn that. The other half of the finding, that the name doesn't say it's keyed by address, matters less: `PAGE_TITLES` works the same way, and the addresses are plain to see in the list.

**Call:** fix

**Kind:** engineering

**Proposed:** Decide this with finding 16. Its fix removes `PAGE_CONTENTS`, and each page's entry then holds its `title` and an `elementInMain`, such as `{ role: "heading", name: "Rules FAQ" }`. That name says what the value is and where the test looks for it, inside the page's `main` part. Nothing more is needed.

If finding 16 is settled with a note in the test guide instead, rename the list to `EXPECTED_ELEMENTS`, and use that name in the note. The tests check the same things either way.

**Why:** The naming rules say to name what a value holds, and they welcome small fixes. I'd leave "ByAddress" out, because `PAGE_TITLES` sits beside this list and doesn't say it either. The rules prefer the codebase's own habits.

**Found while deciding:**
- The list and the one place that reads it — `browserTests/site.browser.js:4` and `:136`
- `code-clarity` skill, "Naming variables" — name the contents, say how a collection is keyed when it matters, and follow the codebase's existing words — `.claude/skills/code-clarity/SKILL.md:25` and `:31`
- The existing list with the same shape — `src/expectedPageTitles.js`
- Archive — earlier naming findings backed by a written rule were fixed too, such as two address constants whose names didn't say they were addresses. Those were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads-2.md`, entries 1 and 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step. The branch has no PR.

**Agent confidence:** 72 — a naming rule covers it, but the exact names are my judgement. The user could find `PAGE_CONTENTS` clear enough next to `PAGE_TITLES`.

**From:** clarity, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 12. Should `CLOUD_SESSION_CHROMIUM` get a name that says it's a path?

**Context:** Visitors never see this. `playwright.config.js` holds the settings for the browser tests. In a Claude cloud session, the tests have to use the Chromium that's already installed. Anywhere else, Playwright uses the one it downloads.

**Before this change:** The file didn't exist.

**What this change does:** It adds a constant holding `/opt/pw-browsers/chromium`. One line uses it twice: once to check that the file exists, and once as the browser to start.

**Issue:** Real, but very small. The name reads like the browser itself, but it's text saying where the browser is. The value sits nine lines above its only use, next to `executablePath` and `existsSync`, so few readers would be misled.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename it to `CLOUD_SESSION_CHROMIUM_PATH` in `playwright.config.js`, at lines 4 and 13. Then run `npm run format`, because line 13 goes past the 120-character limit. The tests pick the same browser as before.

**Why:** It's the same naming rule as finding 10, so the two should go the same way. An earlier review made the same kind of change, from `PRINT_FILES` to `PRINT_FILES_ADDRESS`, because the constant held an address and its name didn't say so. Other constants for places on disk already say what they are, such as `PUBLISHED_FOLDER` and `IMAGE_FOLDER`.

**Found while deciding:**
- The constant and its one use — `playwright.config.js:4`, `:13`
- `code-clarity` skill, "Naming variables" — `.claude/skills/code-clarity/SKILL.md`
- Past call to rename `PRINT_FILES` to `PRINT_FILES_ADDRESS`. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads-2.md`, entry 1
- The step says why this setting exists: in a cloud session the tests must be told to use the browser that's there — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`, "Additional information"
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history (new file), PR (none yet)

**Agent confidence:** 70 — a written rule and a close past call support it. The user could find the name clear enough beside `executablePath`.

**From:** clarity, Medium, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 13. Should the browser test for `?players=2` say it "shows" two players' supply cards rather than "prints" them?

**Context:** `/darkham/print-and-play-scenario` lays out the Darkham Horror scenario cards for a visitor to print. An address ending in `?players=2` gives enough supply cards for two players instead of four.

**Before this change:** No test opened this page in a real browser. `src/pages.test.jsx` has a test with a similar name, "prints the supply cards at '%s' for %i players", which counts cards in an imitated browser.

**What this change does:** It adds a browser test called "prints two players' supply cards when the address asks for two players". The test opens the page and counts two pictures named "Food" and four named "Bandage".

**Issue:** The finding is real but small. The test never prints or makes a PDF. In a real browser, which can print, "prints" could make a reader think the printed pages are checked. They aren't: the test guide leaves how the print pages print to checking by eye. The test itself is right, and the site has no print-only styles, so nothing is wrong for a visitor.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename the test to "shows two players' supply cards when the address asks for two players". Leave the names in `src/pages.test.jsx` as they are. The test checks the same things, and visitors see no difference.

**Why:**
- The test guide says a reader should understand a test's purpose from its description alone.
- "Shows" matches the other names in this file, such as "shows /stc/faq, and loads every picture…".
- The next steps make the difference matter more, because step 05 will take screenshots of the print pages "as they'd print".
- The argument for leaving it is that the repo often says "prints" for what a print page lays out, in the roadmap and in the older tests. The older tests run in an imitated browser that can't print, so nobody would misread them, and the guide says not to go looking in other files for names to fix.

**Found while deciding:**
- The test — counts pictures on the page — `browserTests/site.browser.js:110-115`
- Test guide — names must be clear on their own, how the print pages print is checked by eye, and don't search other files for names to fix — `.claude/skills/test-writing/SKILL.md`, "Step 1", step 2c and "Reliability and style"
- The step — says "open the three print pages, and get the right supply cards for `?players=2`", with nothing about printing them — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md:14`
- The screenshots step — will capture the print pages as they'd print — `docs/roadmap/m04-secure-packages/05-compare-screenshots.md:7`
- Evidence for leaving it: the same use of "prints" — `src/pages.test.jsx:112` and `:258`, `docs/roadmap/x-m01-back-online/x-02-static-site.md:15`
- Archive — an earlier review renamed a build test whose name promised more than it checked. Another chose the name "prints the supply cards at '%s' for %i players" without discussing the word "prints". Both were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 3; `.claude/decision-maker/archive/2026-12-23-claude-m03-fix-bugs.md`, entries 5 and 6
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`. The branch has no PR.

**Agent confidence:** 68 — the rule about clear test names points this way and the fix is one word. The user could see "prints" as this repo's normal word for these pages and leave it.

**From:** clarity, Medium, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 16. Should each page's title and the thing the browser test looks for on it sit together in one list, or stay in two lists with a note in the test guide?

**Context:** Visitors see nothing of this. The tests check all 17 pages from a list of addresses. `src/expectedPageTitles.js` holds that list, with each page's title, and three test files read it.

**Before this change:** There was one list. Someone adding a page added one line there, and both test files covered it.

**What this change does:** It adds a second list, `PAGE_CONTENTS` in `browserTests/site.browser.js`, with the same 17 addresses and one heading or picture to look for on each page. The test guide says a page's address and title go in the first list, and doesn't mention the second.

**Issue:** The finding is real. I removed one page's entry in a copy, and its test failed with "Cannot destructure property 'role' of 'PAGE_CONTENTS[address]' as it is undefined". So a forgotten entry can't slip through, but the message doesn't say what to add. An entry for a page that's been removed would stay behind unnoticed.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep one list. This also settles finding 11.
- Rename `src/expectedPageTitles.js` to `src/expectedPages.js`, and `PAGE_TITLES` to `EXPECTED_PAGES`. Each address then holds both facts, for example:

  ```js
  "/stc/faq": {
      title: "Rules FAQ · Space the Convergence · Keyboards & Dice",
      elementInMain: { role: "heading", name: "Rules FAQ" },
  },
  ```

- Delete `PAGE_CONTENTS`. `expectPage` reads both facts from the list, so it no longer needs the title passed in, and its calls become `expectPage(page, address)`.
- Update `src/pages.test.jsx` and `src/build.test.js` to read `title` from each entry.
- In the test guide, change the sentence to say that a page's address, its title and the element the browser test looks for go in `src/expectedPages.js`, "which all three use".

The tests check exactly what they check now. Adding a page then means one entry in one file.

The smaller fix is to keep both lists and add to the guide's sentence that a new page also needs an entry in the browser test's list. Choose that if touching the two older test files isn't worth it.

**Why:**
- The design rule `one-fact-one-home` names a page's address as something to keep in one place.
- The clarity rules prefer code that carries its own meaning over a note. A note only helps someone who reads it, and it would need its own upkeep.
- One list also makes the browser tests shorter, because every call to `expectPage` passes a title it could look up.
- The argument for the note is that a missing entry already fails a test, so the second list is a nuisance rather than a risk.

**Found while deciding:**
- The two lists — the same 17 addresses in each — `browserTests/site.browser.js:4-22`, `src/expectedPageTitles.js`
- Test guide — sends people to the titles list only — `.claude/skills/test-writing/SKILL.md:12`
- Design rules — one copy of a fact, "a page's address" included — `.claude/skills/code-design/SKILL.md:69`
- The step — a test must fail if a page doesn't show its own title and content, so the second fact is needed — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`, "Acceptance criteria"
- Trial in a copy outside the repo, 2026-12-26 — with one list, all 244 tests and all 56 browser tests passed, and so did lint. The two older test files needed only small edits.
- Archive — earlier reviews gave repeated facts one home, such as an address typed in eight links. That was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 18
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the backlog. The branch has no PR.

**Agent confidence:** 70 — a design rule covers the repeat and the change is tried. The user could prefer the one-line note, since a forgotten entry already fails.

**From:** design, Low, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 17. Should the menus' names and links be kept in one list that both test files read, or stay written out in each?

**Context:** The site has a main menu and a smaller menu for each project. A visitor uses them to move between pages. Two test files list the menus' links: one checks what each menu shows, and the other clicks through them in a real browser.

**Before this change:** Only `src/pages.test.jsx` listed them. It checks each menu's name and its links in order, but not where the links go.

**What this change does:** It adds `MENU_LINKS` to `browserTests/site.browser.js`. It's a route through the site: a main menu link, then the links in that project's own menu, and so on, ending at the home page. The test clicks each one and checks that the right page opens, then goes back through them all.

**Issue:** The repeat is real, but it costs little. A renamed link fails both tests. A link added to a menu fails the page test, but the browser test doesn't notice. I added a Rankings link in a copy: the page test failed at once, and the browser test still passed without clicking it, although its name says "every page in the menus". What could be missed is a new link that opens the wrong page. A link to a page that doesn't exist would still fail the build test.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. Each file keeps its own list. Someone who adds a menu link gets a failed page test, and the test guide already tells them to change a browser test when what a visitor can do changes.

If the user wants it closed, the way to do it is a shared list of menus, each with its links' names and addresses, beside the list of pages in finding 16. The browser test would work out its route from that list.

**Why:**
- The two lists aren't the same thing. One is what each menu shows, in order. The other is the order to click links in, which has to open a project before its menu appears and leave the home page until last.
- Sharing would mean code in the test to turn menus into a route. The test guide warns against that: "a test should be readable on its own".
- The design rule `one-fact-one-home` asks whether two copies drifting apart would cause a bug or just mess. Here it's close to just mess, because most mistakes fail a test.
- Finding 16 goes the other way because its two lists have exactly the same addresses and combine with no extra logic.

**Found while deciding:**
- The two lists — `browserTests/site.browser.js:23-36`, `src/pages.test.jsx:14-17` and `:72-88`
- The menus themselves hold the real names and addresses — `src/frontend/components/navBars/`
- Design rules — the test for one home, and similar logic can wait while a shared fact can't — `.claude/skills/code-design/SKILL.md:69` and `:203`
- Test guide — don't over-abstract, and change a browser test when what a visitor can do changes — `.claude/skills/test-writing/SKILL.md`, steps 2c and 2d
- The build test — checks that every link inside the site points at a file that exists — `src/build.test.js`
- Trial in a copy outside the repo, 2026-12-26 — the added Rankings link failed one page test, and all four runs of the browser menu test passed
- Evidence for sharing: earlier reviews usually gave a repeated fact one home. The calls I checked were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 18; `.claude/decision-maker/archive/2026-12-23-claude-m03-clear-out-leftovers.md`, entry 2
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step (it asks for moving between pages with the menus, not how to list them). The branch has no PR.

**Agent confidence:** 62 — this is mostly my judgement of whether sharing is worth it. A user who reads `one-fact-one-home` strictly, or wants the browser test to click every new menu link without being told, would share the list.

**From:** design, Low, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 18. How should the tests allow the one 404 error that the Page Not Found page always causes: with an option, by letting that test remove it from a list, or with a fixed address?

**Context:** Visitors see nothing of this. Every browser test fails if the browser's console reports an error. Opening an address that doesn't exist always makes the browser report a 404, so the Page Not Found test needs an exception. I decided this together with 19, because one change settles both.

**Before this change:** There were no browser tests.

**What this change does:** The shared setup has an option, `missingAddress`. The Page Not Found test sets it with `test.use`, inside a `describe` that exists only for that. The shared check then ignores errors from that address.

**Issue:** The finding is real but small. In every other test the option is `undefined`, so the check compares against an address like `http://127.0.0.1:1234undefined`. That does no harm, but it's odd. A reader has to follow an option, a `test.use` and a one-test `describe` to learn that a single 404 is allowed.

**Call:** fix

**Kind:** engineering

**Proposed:** Remove the option, but not in the way the reviewer suggests:
- In `siteTest.js`, export `MISSING_ADDRESS = "/stc/nope"`. The shared check ignores the browser's 404 message for that address and nothing else, as 19 describes.
- In `site.browser.js`, open `MISSING_ADDRESS`, and remove the `test.use` and the `describe` around the test. Put its words in the test's name: "shows the Page Not Found page at an address that doesn't exist, with a way back to the home page".

The tests would check the same things as now. The exception would apply to every test, but only one test opens that address.

**Why:** The option matches the warning in `no-caller-flags`: a shared piece gets a switch for one caller. A fixed address needs no switch.

The reviewer's version would have the test remove an entry from a shared list. The test would then have to be sure the browser's message had arrived before removing it. It would also change a list that the shared setup checks later.

The fixed address suits what comes next too. Step 05 takes screenshots of the Page Not Found page as well, so it could use the same constant.

**Found while deciding:**
- The option, the check and the only place that sets it — `browserTests/siteTest.js:20-29`, `browserTests/site.browser.js:117-119`
- `code-design` skill, `no-caller-flags` — don't add an option so one caller behaves differently — `.claude/skills/code-design/SKILL.md:133`
- Step 01 — the 404 for the Page Not Found page is expected — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`, "Acceptance criteria"
- Step 05 — screenshots include the Page Not Found page — `docs/roadmap/m04-secure-packages/05-compare-screenshots.md:7`
- Trial in a copy outside the repo, 2026-12-26 — with the constant in place of the option, all 56 tests passed
- Checked with nothing relevant: `principles.md` (empty), `context.md`, the archive, git history, the GitHub API (no PR)

**Agent confidence:** 77 — the rule supports removing the option, but the fixed address is my own choice over the reviewer's version. A preference for keeping the exception beside the one test that needs it would change how it's fixed.

**From:** design, Low, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 19. Should the exception for the Page Not Found page ignore only its 404, or every console error from that address?

**Context:** Visitors see nothing of this directly. The Page Not Found page is one built file, `404.html`, with a few small scripts written inside it. The browser tests should notice if that page starts reporting errors. I decided this together with 18.

**Before this change:** There were no browser tests.

**What this change does:** The shared check ignores every console error whose location is the missing address.

**Issue:** The finding is real but narrow. In a copy, I added a script to `404.html` that logs an error with `console.error`, and the Page Not Found test still passed. A script that crashes is already caught: when mine threw an error, the test failed. So only errors logged to the console from the page itself are missed, not crashes or errors from the site's separate script files.

**Call:** fix

**Kind:** engineering

**Proposed:** Ignore an error only when both its text and its address match the expected one: `Failed to load resource: the server responded with a status of 404 (Not Found)`, at `MISSING_ADDRESS` from 18. Build that expected text once, in the same form the check already uses for its list, and compare the two. Any other error from the Page Not Found page would then fail the test.

**Why:** The step says a test fails if the console reports an error, and names only the 404 as expected. The current check allows more than that. Matching the whole message is also simpler than the reviewer's two partial matches. If Chromium ever rewords it, the test fails and prints the new wording, so the fix would be obvious.

**Found while deciding:**
- Step 01 — any console error fails a test, and only the 404 is expected — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md`, "Acceptance criteria"
- The check — `browserTests/siteTest.js:24-29`. Crashes are caught separately at `:23`
- Trial in a copy outside the repo, 2026-12-26 — the logged error passed unnoticed on the current code. It failed the test with the exact match, and all 56 tests passed on the unbroken site
- Checked with nothing relevant: `principles.md` (empty), `context.md`, the archive, git history, the GitHub API (no PR)

**Agent confidence:** 88 — the step's own words cover this directly. The exact match depends on Chromium's wording, so a looser match might be preferred.

**From:** test, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 20. Should the check for missing pictures be split into one for the screen and one for the whole page, or keep one check with a flag?

**Context:** Visitors see nothing of this. Pictures load as a visitor nears them. So `scrollThroughPage` goes down a page one screen at a time, waits for that screen's pictures, and checks the whole page once at the bottom.

**Before this change:** There were no browser tests.

**What this change does:** Both checks use `expectNoMissingPictures`, with `{ inView: true }` for a screen and `{ inView: false }` for the page. The flag passes to `findMissingPictures`, where it turns one filter on or off. Finding 4, already accepted, renames it to `onlyInView`.

**Issue:** The flag is there as described, but it causes little trouble. It changes one line, in functions used only in this file. Both calls are three lines apart in the same function.

**Call:** leave

**Kind:** engineering

**Proposed:** Do the rename from finding 4 and nothing more. The two calls would read `{ onlyInView: true }` and `{ onlyInView: false }`, and the checks would work as they do now.

**Why:** The `no-caller-flags` rule is about bending an existing shared function to serve a new caller. Here one function asks the same question twice, about a smaller and a larger area. The `code-clarity` skill allows a flag written as a named option, which this is.

Splitting would also add code. `findMissingPictures` runs inside the browser, and Playwright sends only that one function there, so two versions couldn't share a helper. The reviewer's way round it returns extra details for every picture, then adds two more functions to choose from them. That's more to read than one well-named flag.

**Found while deciding:**
- Both calls, and the one line the flag changes — `browserTests/siteTest.js:44-50`, `:74-93`
- `code-clarity` skill — for a flag, use a named option, a named string or two functions — `.claude/skills/code-clarity/SKILL.md:78`
- `code-design` skill, `no-caller-flags` — aimed at an existing shared function given a switch for a new caller — `.claude/skills/code-design/SKILL.md:133`
- Checked with nothing relevant: `principles.md` (empty), `context.md`, the roadmap step, the archive, git history, the GitHub API (no PR)

**Agent confidence:** 80 — a written rule allows this form. Someone who prefers two named functions could still choose the split, because the same rule allows that too.

**From:** design, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 21. Should the test server lose its unused fallback file type, and the file types no test opens?

**Context:** Visitors never see this. A web server tells the browser what kind of file it's sending, such as `image/webp`. GitHub Pages does this for the real site. `browserTests/siteServer.js` does it for the browser tests, from a table of 11 file endings called `CONTENT_TYPES`.

**Before this change:** There was no test server.

**What this change does:** It adds the table, and a fallback that sends any other ending as `application/octet-stream`, meaning "unknown file".

**Issue:** There are two parts:
- **The fallback:** real. The built site has exactly 11 kinds of file, all in the table, so the fallback never runs. If a new kind of file were added, the tests would send it as "unknown" while GitHub Pages would probably send its proper type. Nobody would be told the two differ.
- **The unused types:** true, but it isn't a problem. The reviewer named two. I opened every page and scrolled down, and the browser never asked for five of them: `.txt`, `.xml`, `.ico`, `.svg` and `.webmanifest`.

**Call:** fix

**Kind:** engineering

**Proposed:** In `sendFile` in `browserTests/siteServer.js`, delete `?? "application/octet-stream"`. Keep all 11 types in the table.

The tests run the same today. If a page later asks for a kind of file that isn't in the table, the run stops with `Invalid value "undefined" for header "Content-Type"`, pointing at `sendFile`. Whoever added the file then adds its type.

**Why:**
- The `yagni` rule says each part must serve a current requirement. Nothing uses the fallback, and it would hide a gap.
- The table does serve one. The step asks for the built files to be served "the way GitHub Pages does", and the table covers every kind of file the build makes. Cutting it to what today's tests open would remove five entries, and a later test that opens the Cockatrice file would have to put one back.
- The live site sends the same types as the table for all seven kinds I checked, including four of the five that no page asks for.

**Found while deciding:**
- The built files, 2026-12-26 — 11 kinds, all in the table — `build/client`, `browserTests/siteServer.js:6-18`
- My trial outside the repo, 2026-12-26 — with the fallback gone, every page still opened. An unlisted type (`.pdf`) stopped the server with the error above
- The live site, 2026-12-26 — its types for `.txt`, `.xml`, `.webmanifest`, `.ico`, `.svg`, `.html` and `.png` match the table exactly — https://www.keyboardsanddice.com/spaceTheConvergence.xml
- GitHub's documentation — Pages knows more than 750 file types — https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Step 01 — "serves the built files the way GitHub Pages does" — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md:7`
- `code-design` skill, `yagni` — `.claude/skills/code-design/SKILL.md`
- Past call to delete code that no run had needed, the link checker's retry. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, steps 02 to 05, PR (none yet)

**Agent confidence:** 76 — the design rule covers the fallback, and the step's wording covers the table. The error doesn't name the file, so the user might prefer to keep the fallback.

**From:** design, Low, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 22. Should the browser tests keep a 60-second limit for each test, or use Playwright's usual 30 seconds?

**Context:** Visitors never see this. Playwright stops a test that runs too long and counts it as failed. The browser tests run on every pull request and before every deploy, so a test stopped too early would hold up publishing the site.

**Before this change:** There were no browser tests.

**What this change does:** It adds 56 of them, and doubles the usual limit with `timeout: 60_000`. Nothing says why.

**Issue:** Real, but small. Nothing measured so far needs the longer limit, and a stuck test takes 30 seconds longer to report. The speed on GitHub's machines is still unknown.

I ran the tests twice with the usual 30-second limit, while other work was keeping this machine very busy. All 56 passed both times:

| Tests at once | Whole run | Slowest test |
| --- | --- | --- |
| 2 | 54 seconds | 6.6 seconds |
| 4 | 69 seconds | 15.9 seconds |

GitHub's machines have four processors, and Playwright runs half that many tests at once by default. So the first row is the closer match.

**Call:** fix

**Kind:** engineering

**Proposed:** Delete `timeout: 60_000` from `playwright.config.js`, so each test gets 30 seconds. When the pull request's own run finishes on GitHub, look at the slowest test. If it took more than about 15 seconds, put the line back, and give the measured time in the commit message.

**Why:** The `yagni` rule asks each part to serve a current need, and nothing shows one here. The slowest test had more than four times the room it needed in the run closest to GitHub's setup, even on a busy machine. The pull request's run gives the missing number before anything is merged, so removing the line can't surprise a deploy. The 15-second mark is my judgement: it leaves double the time needed.

**Found while deciding:**
- The setting — `playwright.config.js:12`
- My two runs, 2026-12-26, in the table above. The reviewer's run had a slowest test of 4.9 seconds
- Playwright's documentation — 30 seconds for each test by default, and as many tests at once as half the processors — https://playwright.dev/docs/api/class-testconfig
- Playwright's documentation — waiting for something to appear on a page has its own 5-second limit, which this setting doesn't change — https://playwright.dev/docs/test-timeouts
- GitHub's documentation — its standard Linux machine for public repos has four processors — https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- `code-design` skill, `yagni` — `.claude/skills/code-design/SKILL.md`
- Past call to delete the link checker's retry, because no run had needed it. Auto-accepted, so weak evidence. That command can't block a release and these tests can, so it isn't an exact match — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step (sets no time limit), git history (new file), PR (none yet)

**Agent confidence:** 68 — a slow run on GitHub would change the call. So would the user preferring extra room, since a false failure holds up publishing.

**From:** design, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 23. Should the path to the built site, `build/client`, be written once and shared by the browser tests and the link checker?

**Context:** Visitors never see this. The build puts the finished site in `build/client`. The browser tests and `npm run check-links` both read it from there.

**Before this change:** `checkLinks.js` had `PUBLISHED_FOLDER = "build/client"`. The deploy workflow and `CLAUDE.md` also wrote the path out.

**What this change does:** `browserTests/siteTest.js` adds a second constant with the same name and value.

**Issue:** The repeat is real, but the harm is small. The folder is really set by `buildDirectory` in `react-router.config.js`, and React Router adds `client`. If someone changed it and missed a copy:
- **On GitHub,** the folder wouldn't exist. The browser tests would stop with "no such file", and nothing would be published.
- **On someone's own computer,** both commands stop the same way when the folder is missing. They would only test old files if an old `build/client` were still there.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. Each file keeps its own constant. If the folder is ever moved, searching the repo for `build/client` finds every place, and a missed one fails on GitHub.

If the user prefers one copy, put `PUBLISHED_FOLDER` in `src/config.js`. `checkLinks.js` already imports the site's address from there.

**Why:**
- The `one-fact-one-home` rule pulls the other way: it says to keep one copy of a fact, however few copies there are. I put it second because sharing the constant wouldn't give the path one home. The workflow has to write it out, and the setting that decides it is in `react-router.config.js`.
- The rule's own test is whether copies that differ would cause a bug. Here they mostly cause an immediate, clear failure.
- An earlier review weighed the same rule for a repeated folder name. It left the name alone, because the fix couldn't give it one home and tests caught a mismatch. Both reasons apply here too.

**Found while deciding:**
- Every place the path is set or used — `react-router.config.js:6`, `:13`, `checkLinks.js:15`, `browserTests/siteTest.js:4`, `.github/workflows/check-and-deploy.yml:39`, `CLAUDE.md:58`
- My trial outside the repo, 2026-12-26 — with the folder missing, the test server and the link checker each stopped with "no such file or directory"
- `code-design` skill, `one-fact-one-home` — `.claude/skills/code-design/SKILL.md`
- Past call to leave a repeated folder name. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 3
- Past call the other way: eight copies of a repo's address became two constants. There, constants in one file removed the repeat. Also auto-accepted — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 18
- Steps 04 and 05 — both compare two builds, so later code will probably need more than one folder. `startGitHubPagesServer` already takes the folder as an argument — `docs/roadmap/m04-secure-packages/04-merge-by-itself.md`, `docs/roadmap/m04-secure-packages/05-compare-screenshots.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, PR (none yet)

**Agent confidence:** 62 — a strict reading of `one-fact-one-home` would change the call, and the fix is only a few lines.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 24. Can the browser tests step be marked finished now, or should it wait until the workflow has run on GitHub?

**Context:** Visitors never see this. An `x-` in front of a roadmap file's name means the step is finished, and `main` is where people read that. One criterion says the workflow runs the browser tests on every pull request and before every deploy, tests the files about to be published, and stops the site being published on a failure.

**Before this change:** The step was `01-browser-tests.md`, unfinished. The workflow ran the other checks, then built and published.

**What this change does:** It adds two lines to the workflow, to install Chromium and run the tests. It also renames the step to `x-01-browser-tests.md` and fixes the link in step 05.

**Issue:** Both reviewers are right that this criterion hasn't been checked yet: the new lines have never run on GitHub. They differ on when it can be.
- **The pull request's own run** happens before merging. It runs both new lines on GitHub's machine.
- **The run on `main`** uses the same job and the same lines. Two parts happen only there: uploading the files, which comes after the tests in that job, and publishing, which waits for the job to pass. This change touches neither, and both already work.

So the only thing left unseen until `main` is the full sequence on a real deploy.

**Call:** leave

**Kind:** engineering

**Proposed:** Keep the `x-` and the link in step 05, and check the criterion on the pull request before merging:
1. Under "Left for you" in the pull request's description, say it mustn't be merged until its GitHub run passes, including `npx playwright install` and `npx playwright test`.
2. If that run fails, fix it in the same pull request.
3. If it can't be made to pass before merging, take the `x-` off and restore the link in `05-compare-screenshots.md`.
4. After merging, look at the first run on `main`, as with any deploy. Nothing needs renaming if it passes.

`main` then never calls the step finished before the tests have worked on GitHub.

**Why:**
- The roadmap rule holds the name back only for things that can't be checked until the work is on `main`. The part at risk, installing Chromium and running the tests on GitHub's machine, can be checked earlier.
- The step was written after the rule about marking such criteria **After merging**, and this one isn't marked.
- An earlier review kept the `x-` on a step whose last criterion could only be met in a pull request not yet open, as long as it was met before merging.
- The best argument for waiting is the deploy step. Its criterion about checks on a push to `main` was marked **After merging**, and it was renamed afterwards. But nothing had ever been published from the workflow then, and now it has been many times. I chose between the two, and that's my judgement.

**Found while deciding:**
- Roadmap rule — every criterion must be checked, and the name waits when some can only be checked on `main` — `docs/roadmap/CLAUDE.md`, "Marking work done"
- The criterion, with no **After merging** mark — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md:19`
- The workflow — pull requests and `main` share one job, the upload comes after the tests, and `deploy` needs that job to pass — `.github/workflows/check-and-deploy.yml:33-43`
- GitHub's run history — the workflow has passed on every recent push to `main`, most recently on 2026-12-26 — https://github.com/Kenneth-Siu/keyboards-and-dice/actions/runs/51986553633
- Past call to keep the `x-` when the last check happens before merging. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 13
- Past call that set the rule about checks that need the live site. Also auto-accepted — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 9
- Deploy step, 2026-12-23 — its push-to-`main` criterion was marked **After merging**, and the step was renamed in a later commit — `docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md:7`, https://github.com/Kenneth-Siu/keyboards-and-dice/commit/50e56a1d9cacf075ab216344dc6a5e780504ca40
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the milestone's changelog entry. The branch has no pull request yet

**Agent confidence:** 68 — a strict reading of the rule, following the deploy step, would mean renaming in a follow-up after the first deploy. A failed run on the pull request would also change the call.

**From:** design (also docs), Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 25. Should the switched-off lint rule in the browser tests' setup keep its written reason?

**Context:** Visitors see nothing of this. Playwright needs the first parameter of each setup function to be written in curly brackets, even when they're empty. The lint rule `no-empty-pattern` objects to empty ones, so the code switches the rule off for that line.

**Before this change:** The file didn't exist. The repo's two other switched-off lint lines give no reason.

**What this change does:** It switches the rule off for one line and adds a reason: "Playwright refuses a fixture whose first parameter isn't destructured."

**Issue:** The finding is real. The reason warns against replacing `{}` with a named parameter. I made that edit in a copy. Playwright stopped before running any test, with "First argument must use the object destructuring pattern: _", and pointed at the file and line.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep `// eslint-disable-next-line no-empty-pattern` and delete the reason after it. Lint and the tests work as before.

**Why:** The `code-clarity` skill says to drop a comment when one of the checks in the root `CLAUDE.md` already stops the wrong edit. `npm run test:browser` is one of those checks after this change, and it stops this edit at once with a clear message. Removing the whole line fails lint, so both possible mistakes are covered.

ESLint's own docs point the other way and ask for a reason beside each exception. I chose the repo's rule, because it's specific to this code and the two existing exceptions already follow it.

**Found while deciding:**
- The line — `browserTests/siteTest.js:11`
- `code-clarity` skill — drop a comment when a check stops the bug, and delete when in doubt — `.claude/skills/code-clarity/SKILL.md:97`
- The two existing exceptions, neither with a reason — `src/frontend/pages/stc/home/Home.jsx:23`, `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.jsx:14`
- Archive, entries 8 and 20 — they removed a comment explaining a lint setting, and left the reason off those two exceptions because other things covered it. Both were accepted without the user looking, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`
- ESLint docs, pointing the other way — give a reason after `--` — https://eslint.org/docs/latest/use/configure/rules
- Trial in a copy outside the repo, 2026-12-26 — Playwright's message, as quoted above
- Checked with nothing relevant: `principles.md` (empty), `context.md`, the roadmap step, the GitHub API (no PR)

**Agent confidence:** 82 — the comment rule fits, but it doesn't say whether a lint exception's reason counts as a comment. A wish to follow ESLint's advice would change the call.

**From:** clarity, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
