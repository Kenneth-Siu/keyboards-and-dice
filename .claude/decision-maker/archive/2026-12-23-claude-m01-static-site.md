# claude/m01-static-site · 2026-12-23

Scope: uncommitted

## 3. Should the test that checks the built pages' addresses be renamed to say what it really covers, or widened to cover card images that only load as a visitor scrolls?

**Context:** Every page's pictures, links, icons, styles and scripts have to point at a file that exists, or a visitor sees a broken image or a dead link. `src/build.test.js` builds the real site twice, once for `/` and once for `/keyboards-and-dice/`, and checks the files. In the galleries, the rankings, the rules FAQ and part of `/stc`, card images are "lazy": the page holds an empty box, and the browser adds the picture when the visitor scrolls near it.

**Before this change:** No test looked at the built files. The only test checked that the app rendered.

**What this change does:** It adds the build test. One of its tests is named "points every link, image, icon, style and script at a file that exists". It reads the `href` and `src` addresses in the built HTML.

**Issue:** The name promises too much, because a lazy image isn't in the HTML. The gap is smaller than the reviewer says, though:
- 325 of the 421 image files the build makes already have their address in some page's HTML, and so are checked. `/stc/print-and-play` shows the Space the Convergence cards without lazy loading, which covers the cards used in that set's gallery.
- 262 of the checked addresses have a space in them. One has an accent: the front of Reynauld de Châtillon, on the home page.
- About 100 image files aren't checked. Nearly all are the cards in the two Arkham Horror galleries, including the back of Reynauld de Châtillon.

A missing file among those would still be caught. Every lazy image is imported in the code, so the build stops if the file isn't there, and this test file fails with it.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename the test to "points every local href and src in the built HTML at a file that exists". Don't widen it. "Local" matters because the test skips addresses on other websites. The name still fits after finding 2's fix, which makes the same helper follow relative addresses too. What gets checked doesn't change here, and visitors see no difference.

**Why:** The test guide says a test's description must tell a reader what it's for, and this one would mislead someone deciding whether lazy images are safe. Widening it would mean scrolling in a real browser or searching the built scripts for file names, to catch a mistake the build already stops.

**Found while deciding:**
- Built site in `build/client`, 23 December 2026 — I counted the image addresses in the HTML against the image files, which gave the figures above.
- Trial in a copy outside the repo, 23 December 2026 — I deleted one lazy gallery image, `SunnyLebeau (Back).jpg`. The build failed and named the missing file.
- Lazy images — the component gives the picture to a lazy-loading package — `src/frontend/components/cardImages/CardImage.jsx:7`
- Static site step — asks to check that card images with spaces, accents and apostrophes load from the built site. It doesn't ask for an automatic test — `docs/roadmap/x-m01-back-online/x-02-static-site.md:51`
- Test guide — a reader should understand a test's purpose from its description alone — `.claude/skills/test-writing/SKILL.md`, "Reliability and style"
- Checked with nothing relevant: principles and context (both empty), archive, backlog, PR 1. This branch has no PR yet.

**Agent confidence:** 85 — the naming rule covers this directly. The call would change if the user wants every image checked in the built site, whatever the build already catches.

**From:** clarity, High, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 4. Is the random Karn quote on `/stc` worth a test, and should that test check the function, the page or both?

**Context:** The last section of `/stc` shows a picture of Karn with one of 16 quotes, picked at random after the page loads. If the pick goes wrong, the picture shows with no words.

**Before this change:** The `lodash` package's `sample` function made the pick. The page showed the quote the same way, and no test covered it.

**What this change does:** It removes `lodash`, which nothing else used, and picks the quote with one line of its own. A visitor sees no difference. The new page test for `/stc` checks the title, that the page has content and that there are no errors.

**Issue:** The code is right today, but no test would notice if it broke. A missing quote leaves an empty paragraph, which isn't an error. The built file can't show a problem either, because the quote is always empty there. The step also leaves the quote out of the screenshot comparison, so nothing checks it.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one test to `src/pages.test.jsx`, run for both ends of the list, and no separate test of the function:

```jsx
it.each([
    ["first", 0, "“Every act of destruction has a repercussion.”"],
    ["last", 0.999999, "“Until you have lived as a statue, do not talk to me of pigeons.”"],
])("shows a random Karn quote on /stc, from the %s in the list", async (_, randomNumber, quote) => {
    vi.spyOn(Math, "random").mockReturnValue(randomNumber);

    renderAddress("/stc");

    expect(await screen.findByText(quote)).toBeTruthy();
});
```

The site's code stays the same.

**Why:**
- The pick used to be a well-tested package's job and is now this repo's own code. The test guide lists picking logic and off-by-one mistakes as worth testing.
- The guide normally puts logic in a unit test. Here a unit test would miss the page forgetting to ask for a quote, so the page would need a test too. One page test catches both kinds of break.
- Replacing `Math.random` follows the guide, which allows stand-ins for randomness. It rules them out for the site's own modules, so the reviewer's idea of replacing the function in the page test wouldn't fit.

**Found while deciding:**
- Trial in a copy outside the repo, 23 December 2026 — the test passed on the current code. It failed when the function returned nothing, when the pick could go past the end of the list, and when the page never asked for a quote.
- Static site step — the quote is picked in the browser after loading and left out of the screenshots, and `lodash` was used only for it — `docs/roadmap/x-m01-back-online/x-02-static-site.md:47` and `:50`
- Test guide — what to test, which level to use, and where stand-ins are allowed — `.claude/skills/test-writing/SKILL.md`, steps 2b, 2c and 3
- The code — `src/frontend/pages/stc/home/karnFlavorTexts.js:21`, `src/frontend/pages/stc/home/Home.jsx:16`
- Checked with nothing relevant: principles and context (both empty), archive, backlog, git history, PR 1. This branch has no PR yet.

**Agent confidence:** 75 — nothing covers this exact case. The call would change if the user sees a one-line pick as too trivial to test, or wants logic always tested on its own function.

**From:** test, High, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 5. When `SITE_PATH` is set without a slash at the end, should the build add the slash or stop with an error, and does that need its own test build?

**Context:** The site can be served from the top of a domain (`/`) or from a folder such as `/keyboards-and-dice/`. The `SITE_PATH` setting tells the build which, and `sitePath.js` is the only file that reads it. If the setting is wrong, every page's links to its styles, scripts, icons and downloads can point to the wrong place.

**Before this change:** The old site had no such setting. It was always served from `/`.

**What this change does:** It adds `SITE_PATH`, which is `/` when it isn't set. The value is used exactly as given. `/` and `/keyboards-and-dice/` both build a working site.

**Issue:** The issue is real, and worse than the reviewer said. I built a copy of the site with `SITE_PATH=/keyboards-and-dice`, and the build reported success.
- The reviewer thought only the icons, the web manifest and the Cockatrice download would break. The page's style sheets and scripts break too, for example `/keyboards-and-diceassets/root-….css`.
- A visitor would get pages with no styling, and nothing that needs a script would work. Images and links between pages still have correct addresses.
- The two values the roadmap names both work, so this only happens if someone leaves the slash off. That's an easy slip in the deploy step: GitHub's own `configure-pages` action gives the path as `/my-repo`, with no slash.
- Adding that value as another row in `src/build.test.js` wouldn't reliably catch it. I tried it on the unfixed code, and the check on links, styles and scripts still passed. It cuts the setting's length off each address, so the wrong addresses still match real files. Only the web manifest check failed.

**Call:** fix

**Kind:** engineering

**Proposed:** Add the missing slash in `sitePath.js`, as the reviewer suggests:

```js
const sitePath = process.env.SITE_PATH || "/";
export const SITE_PATH = sitePath.endsWith("/") ? sitePath : `${sitePath}/`;
```

- `/keyboards-and-dice` and `/keyboards-and-dice/` would then build the same site. Unset or empty would still mean `/`.
- Don't add a third build to the tests. Add a small, fast test of `sitePath.js` for four cases: not set, empty, with the slash and without it. The two existing builds already check that everything uses the value correctly.
- `CLAUDE.md` needs no change, because both forms would work.

**Why:** The step asks for one setting that gives working links, images and icons. The `code-design` skill says a module should handle a choice itself when it can pick a sensible answer, rather than hand the caller a failure. Only one meaning is possible here, so an error would only make someone retype the value. Adding the slash also lets the deploy step use GitHub's own value directly, including the empty one it gives for a site at the top of a domain. The `test-writing` skill says to test at the cheapest level that catches the bug, which here is a test of one small file.

**Found while deciding:**
- Test builds in a scratch copy, 2026-12-23 — without the slash, the build succeeds but styles, scripts, icons and the download get wrong addresses. With the proposed fix, the published files are identical to the `/keyboards-and-dice/` build. These ran on Node 22, not the pinned Node 26 — `sitePath.js:1`, `src/root.jsx:6`, `src/frontend/pages/stc/downloads/Downloads.jsx:25`
- Static site step — one setting must give working links, images and icons at `/` or `/keyboards-and-dice/` — `docs/roadmap/x-m01-back-online/x-02-static-site.md`, "The pages"
- Changelog, 2026-12-23 — the setting is an environment variable so that a workflow can set it — `docs/roadmap/changelog/2026-12-23-static-site-build.md:12`
- GitHub's `configure-pages` action — gives `/my-repo` or an empty value as examples of its path output — https://github.com/actions/configure-pages/blob/main/action.yml
- `code-design` skill, `pull-complexity-down` — a module should pick a default or handle a failure case itself when it can — `.claude/skills/code-design/SKILL.md`
- `test-writing` skill, step 2c — use the cheapest level that would catch the bug — `.claude/skills/test-writing/SKILL.md`
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, git history. The branch has no PR yet.

**Agent confidence:** 88 — a wish for the build to refuse an unusual value, rather than correct it quietly, would change the call to an error.

**From:** correctness, Medium, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 8. Should the comment above the switched-off lint rule in `eslint.config.js` go?

**Context:** Visitors never see this. `eslint.config.js` holds the settings for `npm run lint`. Two pages change something straight after they load: the random quote on `/stc`, and the number of supply cards on `/darkham/print-and-play-scenario`. The lint rule `react-hooks/set-state-in-effect` reports that pattern, so this change switches the rule off for the whole site and says why in a comment. Findings 8, 9, 13 and 20 all concern this pattern, and I decided them together.

**Before this change:** The repo had no linter, so there was no setting and no comment.

**What this change does:** It adds the ESLint settings, with the rule off everywhere and the comment above it.

**Issue:** The finding is real. The comment gives a reason for the setting. It doesn't name a mistake that nothing else would catch. Turning the rule back on fails `npm run lint` at once, with an error at each of the two effects. The root `CLAUDE.md` also already says that a page reads anything only the browser knows after it loads.

**Call:** fix

**Kind:** engineering

**Proposed:** Delete the comment, together with the setting it explains (finding 20). If the user keeps the setting, delete the comment anyway. The site and the lint result stay the same.

**Why:** The `code-clarity` skill says to drop a comment when nearby docs already say the same thing, or when a check already stops the mistake. Both are true here. The clash with finding 20 goes away, because the comment should go whichever way that one is decided.

**Found while deciding:**
- `code-clarity` skill — a comment must name the wrong edit it stops, and must pass two checks: nothing nearby says it, and no tool already stops the bug — `.claude/skills/code-clarity/SKILL.md:85`, `:96-97`
- Root `CLAUDE.md` — already states the constraint, with `?players=2` as its example — `CLAUDE.md:25`
- Test in a copy outside the repo, 2026-12-23 — with the setting removed, lint fails with exactly two errors — `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.jsx:13`, `src/frontend/pages/stc/home/Home.jsx:18`
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive (no calls the user made themselves), the GitHub API (no PR for this branch)

**Agent confidence:** 90 — the comment rule covers this directly. Only a wish to keep reasons beside lint settings would change it.

**From:** clarity, Medium, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 9. Should the comment about reading the number of players after the page loads stay?

**Context:** `/darkham/print-and-play-scenario` shows the campaign's cards to print, and `?players=2` in the address changes how many supply cards it shows. The built file always holds four players' worth, so the page reads the address after it loads. The comment warns against reading it earlier.

**Before this change:** A server drew the page for each visit and knew the address, so the page read the number while drawing. There was no comment.

**What this change does:** It moves the reading into an effect and adds the comment.

**Issue:** The comment names a real mistake. I made that edit in a copy: lint passed, all the existing page tests passed, and React reported that the page didn't match the built file. So today the comment is the only thing beside the code that stops it. The root `CLAUDE.md` gives the rule and this same example, but not what breaks.

**Call:** fix

**Kind:** engineering

**Proposed:** Add the test from finding 13 first, then delete the comment. The page works the same, and anyone who moves the reading back gets a failing test. If the user decides against the test, keep the comment.

**Why:** The `code-clarity` skill covers this case: "If the constraint has no test at all, write the test rather than the comment." It also says to cut a comment when the root `CLAUDE.md` states the same constraint, and to delete when in doubt. The test protects more, because it fails when someone makes the mistake.

**Found while deciding:**
- `code-clarity` skill — write the test rather than the comment, and delete when in doubt — `.claude/skills/code-clarity/SKILL.md:94-97`
- Root `CLAUDE.md` — a page reads `?players=2` after it loads, because the built file can't hold it — `CLAUDE.md:25`
- Static site step — the file holds four players, and the page applies the number after it loads — `docs/roadmap/x-m01-back-online/x-02-static-site.md:15`
- Test in a copy outside the repo, 2026-12-23 — reading the address while drawing passes lint and every existing page test — `src/pages.test.jsx:54-62`
- Checked with nothing relevant: `principles.md`, `context.md`, the archive, the GitHub API (no PR for this branch)

**Agent confidence:** 87 — the rule covers this directly once the test exists. Without the test, the call becomes `leave`.

**From:** clarity, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 12. Should a test check that following a link takes the visitor to the top of the next page, or should the unused `scrollTo` stand-in just be removed?

**Context:** When a visitor follows a link from far down one page, the next page should start at the top. The browser doesn't do this by itself here, because the site swaps pages without a full reload. A small component, `ScrollToTop`, does it.

**Before this change:** `App.js` called `ScrollToTop`, and the page scrolled up smoothly at every change of address. The one test rendered the app but didn't check scrolling.

**What this change does:** It deletes `App.js` and puts `<ScrollToTop />` in the new `src/root.jsx`, the outer shell of every page. Scrolling is meant to work as before. The new page tests replace the browser's `scrollTo` with a stand-in, but they never render `root.jsx`, so nothing calls it.

**Issue:** The finding is real. With the `<ScrollToTop />` line deleted, all the page tests still pass. The build test can't notice either, because it reads files and nothing runs in them. The unused stand-in also makes it look as if scrolling is covered.

**Call:** fix

**Kind:** engineering

**Proposed:** Do both parts:
1. In `src/pages.test.jsx`, remove the `vi.stubGlobal("scrollTo", vi.fn())` line and the `vi.unstubAllGlobals()` line that cleans up after it.
2. Add `src/root.test.jsx` with one test, "scrolls to the top when a visitor follows a link to another page". It uses React Router's `createRoutesStub` to put two tiny pages inside the real `Root`, and renders them with `{ container: document }`. It then clears the calls from the first load, clicks the link, and expects `scrollTo` to have been called with `top: 0`. It has to silence `console.error`, because rendering a whole page inside a test logs a few messages that don't matter here.

The site's code stays the same. How the scrolling looks is still checked by eye.

**Why:**
- The owner added this behaviour on purpose, and this change moved the line that switches it on.
- The guide leaves a case to checking by eye only when nothing but a browser could catch it. The trial shows a test can catch this one.
- The guide warns against only checking that something was called, except when the call is what matters. Here, asking the browser to scroll is all the site's code does.
- The main argument against is React Router's own advice. It strongly recommends `createRoutesStub` only for small reusable components, and a real browser for whole routes. Its reasons are about TypeScript types and page data, and this site has neither. A browser test would mean a new tool for one line.

If the user finds the test too much for one line, the fallback is part 1 alone, with scrolling checked by eye.

**Found while deciding:**
- Trial in a copy outside the repo, 23 December 2026 — the page tests gave the same results without the stand-in. They also passed with `<ScrollToTop />` deleted. The proposed test passed on the current code. It failed with the line deleted, and also when scrolling happened only on the first load. It took about 25 lines.
- Git history, commit `eaf1253`, 12 June 2025 — the owner added `ScrollToTop`, with the message "Not the ideal fix to the scrolling issue". So they wanted the behaviour but weren't happy with how it was done — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/eaf12537a43b758f744efca7b554a81f27337068
- Static site step — each page has to work the same as before — `docs/roadmap/x-m01-back-online/x-02-static-site.md:18`
- Test guide — when to check by eye, and when checking a call is right — `.claude/skills/test-writing/SKILL.md:66` and `:87`
- React Router's testing docs, read 23 December 2026 — what `createRoutesStub` is for and its limits — https://reactrouter.com/start/framework/testing
- The code — `src/root.jsx:25`, `src/pages.test.jsx:12`, `src/frontend/components/ScrollToTop.js:8`
- Checked with nothing relevant: principles and context (both empty), archive, backlog, PR 1. This branch has no PR yet.

**Agent confidence:** 60 — I'm sure about removing the unused stand-in, less so about the new test. The call would change if the user prefers to follow React Router's advice, or sees one line as low enough risk to check by eye.

**From:** test, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 13. Should a test check that the scenario print page starts from its built file without a mismatch, or is looking in a browser enough?

**Context:** Someone who opens `/darkham/print-and-play-scenario?players=2` first gets the built file, with supply cards for four players. React then takes over the page and changes it to two. Its first drawing has to match the built file. If it doesn't, React logs an error in the console and draws that part of the page again.

**Before this change:** The server drew each page with the address in hand, so the file and the first drawing always agreed. The repo had only one test, and it didn't cover this.

**What this change does:** It holds the number in state, starts it at four and applies the address after loading. One new test checks that the built file has four Food cards. Another draws the page from nothing and checks that `?players=2` ends with two. Neither goes from the built page to the browser's version.

**Issue:** The gap is real. With the number read while drawing, every current page test still passed. The build test would too, because a build has no `?players=` to read. The published page would then log an error in the console, which the step rules out.

The random quote on `/stc` has the same gap: working it out while drawing also causes a mismatch that nothing reliably catches.

**Call:** fix

**Kind:** engineering

**Proposed:** Add this to `src/pages.test.jsx`, using the real routes:

1. Split `renderAddress` so that a small function makes the page for an address without drawing it.
2. Add a test such as "turns the built page for four players into the page for two without errors". It turns the page with no number into HTML with `renderToString`, then starts React on it at `?players=2` with Testing Library's `hydrate: true`. It checks that two players' supply cards show and that `onRecoverableError` was never called.
3. Add a second test the same way for the quote on `/stc`. Set `Math.random` to a different value for each drawing, so that a mismatch can't be missed by luck. This goes beyond the finding, but it lets finding 20's exception there stay bare.

The site doesn't change. The tests would fail if either page went back to working its value out while drawing.

**Why:** The repo's rule is to write a test when a constraint has none. The `test-writing` skill leaves to the eye only what a browser alone could catch, and this can be caught without one. The players test passed on today's code and failed on the broken version in all five runs. It took about a fifth of a second and needs no new package. A look in a browser protects the page once; the test protects it on every change, and lets the comment in finding 9 go.

**Found while deciding:**
- `code-clarity` skill — a constraint with no test gets a test, not a comment — `.claude/skills/code-clarity/SKILL.md:97`
- `test-writing` skill — only cases a browser alone could catch are left to the eye; page tests stay few; randomness may be replaced in a test — `.claude/skills/test-writing/SKILL.md:61`, `:66`, `:100`
- Static site step — the built file holds four players, the page applies the number after loading, no page shows console errors, and the quote is picked after loading so it doesn't differ from the HTML — `docs/roadmap/x-m01-back-online/x-02-static-site.md:15`, `:19`, `:47`
- React docs — treat mismatches as bugs and fix them; `onRecoverableError` is called when React recovers from an error by itself — https://react.dev/reference/react-dom/client/hydrateRoot
- Tests in a copy outside the repo, 2026-12-23, on Node 22 rather than the pinned Node 26 — the players test behaved as described above. A plain quote test passed on today's code and missed the broken version once in seven runs, because both drawings can pick the same quote. My version with `Math.random` set caught the broken page, but its check for one particular quote failed on today's code, because the first drawing never picks a quote. Set the two values as in step 3, and run it on both versions
- Checked with nothing relevant: `principles.md`, `context.md`, the archive, the GitHub API (no PR for this branch)

**Agent confidence:** 84 — the test-over-comment rule covers the players test directly. The quote test is less certain: the user may want only the one the reviewer asked for.

**From:** test, Medium, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 14. Should the Windows tile icon's address be made relative like the other icons, or should the file be planned for removal?

**Context:** Internet Explorer 11 could pin a website to the Windows Start menu as a tile. `public/browserconfig.xml` tells it which picture and colour to use. No other part of the site uses the file.

**Before this change:** The file named the picture as `/mstile-150x150.png`. That was right, because the site was always served from `/`.

**What this change does:** It leaves this file alone, but makes it possible to serve the site from `/keyboards-and-dice/`. It also makes the icon addresses in `public/site.webmanifest` relative, so they work at either path.

**Issue:** The issue is real but has almost no effect. At `/keyboards-and-dice/`, the address points outside this site. But the browser wouldn't get that far. It looks for this file at the top of the domain unless a page names it, and no page does. So at the temporary address the file isn't read at all, with or without the fix. At `www.keyboardsanddice.com`, both forms of the address work. This is the one icon address the change left tied to `/`.

**Call:** fix

**Kind:** engineering

**Proposed:** Change `src="/mstile-150x150.png"` to `src="mstile-150x150.png"` in `public/browserconfig.xml`. The address would then be right wherever the site is served from, as in `site.webmanifest`. Add nothing else: no tag in the pages naming the file, no test and no backlog entry. No visitor would see a difference at either address.

**Why:** The step says icons must work at both paths, and the same change already fixed the web manifest this way. It's a tiny edit, and it saves the next reader from wondering whether this file was missed. Removing the file is a separate choice about dropping old browsers that nobody has asked for. The step says visitors see no difference, so removal doesn't belong here.

**Found while deciding:**
- Static site step — links, images and icons must work at either path, and visitors see no difference — `docs/roadmap/x-m01-back-online/x-02-static-site.md`, summary and "The pages"
- The diff — both icon addresses in the web manifest were made relative — `public/site.webmanifest:6`
- The file itself — still uses an address starting with `/` — `public/browserconfig.xml:5`
- Microsoft's reference for this file — relative addresses are read from the file's own folder. Without a tag in the page, IE11 looks for the file only at the top of the server. It also says full addresses give the best results, but a full address would have to change when the domain moves — https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/platform-apis/dn320426(v=vs.85)
- Microsoft's notice on Internet Explorer 11 — support for the desktop app ended on 15 June 2022 on certain versions of Windows 10 — https://learn.microsoft.com/en-us/lifecycle/announcements/internet-explorer-11-end-of-support
- Git history — the file was added on 2021-06-03 and hasn't changed since. The commit message gives no reason — commit `4c3ffdf`
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, `docs/roadmap/backlog.md` (its list of unused files doesn't mention this one). The branch has no PR yet.

**Agent confidence:** 80 — a decision to drop support for Internet Explorer would make removing the file and its pictures the better call.

**From:** correctness, Low, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 15. Does the main menu need a comment saying why it doesn't use React Router's `NavLink`, and should its three near-identical project layouts be merged?

**Context:** The main menu highlights the project a visitor is in. The "Page Not Found" page must highlight nothing, because GitHub Pages shows one `404.html` for every address that doesn't exist. `SectionLink`, in `src/frontend/components/navBars/MainNavBar.jsx`, draws each menu link. Each project's layout tells the menu which section to highlight.

**Before this change:** Each menu link was a `NavLink`, which highlights itself when the address is inside its section. A wrong address such as `/stc/nope` highlighted "Space the Convergence" and showed that project's own menu.

**What this change does:** Each layout passes the section name to the menu. The Page Not Found page passes none, so it highlights nothing at any address.

**Issue:** The code doesn't say why `NavLink` was dropped, so someone tidying up could put it back. A mistyped section name would also lose its highlight. The three project layouts differ only in the section name and the project menu.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The menu keeps working as this change made it, with no comment, and the three small layouts stay.

**Why:** The repo's comment rule says to drop a comment when one of the checks already catches the wrong edit. The tests do. I put `NavLink` back in a scratch copy, and two tests failed. Their names say the Page Not Found page has "nothing highlighted and no project menu". Another test checks the highlight for all three projects and About, so a mistyped name in those fails too.

The layouts already share the parts that matter, `MainNavBar` and `SubNavBar`. What repeats is a few lines of plain markup, and each project would still need its own layout file for `routes.js` to name.

**Found while deciding:**
- Comment rule: "No tool already stops the bug". If a wrong edit fails a check, drop the comment — `.claude/skills/code-clarity/SKILL.md:97`
- Static site step: the Page Not Found page shows the main menu with nothing highlighted, at every address — `docs/roadmap/x-m01-back-online/x-02-static-site.md:17`
- Past decision on that page: main menu only, everywhere. It was accepted without the user looking, so it doesn't show their preference — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 7
- Tests: one covers three wrong addresses, another covers the highlight in each section — `src/pages.test.jsx`, "shows the same Page Not Found page at…" and "highlights the section … is in"
- My trial on 2026-12-23: with `NavLink` back, the tests for `/stc/nope` and `/about/nope` failed, because "Space the Convergence" and "About" were highlighted
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), PR (none for this branch yet)

**Agent confidence:** 88 — The comment rule covers this directly, and I tested it. Keeping the three layouts is my judgement. The design rules suggest sharing code at the third copy, so the user might want them merged.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 18. Does the `BUILD_DIRECTORY` setting, which only the tests use, need a comment, a clearer name or nothing?

**Context:** `react-router.config.js` tells the build where to put the finished site. Normally that's `build`, and the files to publish are in `build/client`. The tests in `src/build.test.js` also build the site, once for each path it can be served from. They put those copies in other folders so they don't replace the real one.

**Before this change:** The old build tool chose the folder, and no test built the site.

**What this change does:** It adds the `BUILD_DIRECTORY` environment variable, which is `build` when it isn't set. Only `src/build.test.js` sets it, to `build/test-top-path` and `build/test-sub-path`.

**Issue:** It's true that only the tests use the setting and that `CLAUDE.md` doesn't mention it. Someone could set it in the deploy workflow, and the site would then not be in `build/client`. That's unlikely, because the deploy step already says where the files are. Visitors aren't affected.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The build would keep writing to `build` unless told otherwise, and the tests would keep using their own folders.

**Why:** The reviewer's comment would say what the setting is for. The `code-clarity` skill rules that out twice: comments never say what a value is for, and never say who uses something. The name already says plainly what the setting does. A name such as `TEST_BUILD_DIRECTORY` would describe who uses it, which the skill also advises against. The setting has a real use, because the tests build the real site twice and must not overwrite the copy someone is looking at. React Router's build command has no option for the output folder, so the config file has to read it from somewhere.

**Found while deciding:**
- The config and its only user — `react-router.config.js:8`, `src/build.test.js:25`
- `code-clarity` skill, "A comment must name the bug it stops" and "Disqualifiers" — no comments on what a value is for or who uses it — `.claude/skills/code-clarity/SKILL.md`
- `react-router build --help`, run in a scratch copy of the repo — no option sets the output folder
- Deploy step — already says the files to publish are in `build/client` after `npm run build` — `docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md`, "Additional information"
- Archive, entry 37 — an earlier run chose a clearer name over a comment for a hard-to-read pattern. The call was auto-accepted, so it only shows what was proposed — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup-2.md`, entry 37
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the static site step, changelog. The branch has no PR yet.

**Agent confidence:** 82 — the comment rules cover this directly. A preference for marking test-only settings in their name would change the call to a rename.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 19. Should `npm run build` stay in the list of checks, now that `npm test` already builds the site twice?

**Context:** "Checks" in the root `CLAUDE.md` lists the commands to run before every push. The deploy step will run the same list before it publishes. This only affects how long the checks take. Visitors see nothing.

**Before this change:** The checks ran one small test and then built the site once, with the old tools.

**What this change does:** `npm test` now builds the site for `/` and for `/keyboards-and-dice/`, checks the files and deletes both copies. `npm run build` then builds the `/` version again and keeps it in `build/client`.

**Issue:** The repeat is real, but it costs little. In my copy one build took about 4.5 seconds, and all of `npm test` took about 15 seconds. The reviewer's worry about growth is weaker than it sounds. The lighter-images step says "a command makes the smaller ones", which suggests images are shrunk by a separate command and not on every build.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The checks would still end with `npm run build`, which leaves a finished site in `build/client`, ready to open with `npx serve build/client`. If builds become slow later, this can be looked at again.

**Why:** The last build isn't a pure repeat. It's the only check that runs the real `npm run build` command with its normal output folder, which is what the deploy step will publish from. The tests start the build tool directly and write to other folders. So a mistake in the command or the folder would show up here and not in the tests. The step also asks for "Checks" to give the build command alongside format, lint and test. Saving about 5 seconds isn't worth losing that.

**Found while deciding:**
- Static site step — there are commands to format, lint, test and build, and "Checks" gives them — `docs/roadmap/x-m01-back-online/x-02-static-site.md`, "The checks"
- Deploy step — a push runs every check, then builds and publishes. The files come from `build/client` after `npm run build` — `docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md`
- Lighter images step — the original images stay in the repo, and a command makes the smaller ones — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md`
- The tests — start the build tool directly, with their own output folders, and delete them afterwards — `src/build.test.js:18-30`
- Timings from a scratch copy, 2026-12-23 — one build 4.5 to 5.2 seconds, all tests about 15 seconds. These ran on Node 22, not the pinned Node 26.
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, changelog, git history. The branch has no PR yet.

**Agent confidence:** 78 — a build that takes much longer, or a stated wish for faster checks, would change the call.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 20. Should the lint rule about setting state in an effect be off for the whole site, or only at the two places that need to break it?

**Context:** Visitors see no difference. The rule warns when a component works something out after drawing, when it could have done so while drawing. That mistake makes the page draw twice. Two places have to do it: the random quote on `/stc`, and the number of players on `/darkham/print-and-play-scenario`. Their values exist only in the browser, not in the built file.

**Before this change:** There was no linter, so nothing warned about this anywhere.

**What this change does:** It adds React's recommended lint rules and switches this one off for every file.

**Issue:** The finding is real. The rule reports only those two places today. With it off everywhere, a later component that makes the mistake for no good reason gets no warning.

**Call:** fix

**Kind:** engineering

**Proposed:**
- Remove the setting and its comment from `eslint.config.js`.
- Put `// eslint-disable-next-line react-hooks/set-state-in-effect` above `setKarnQuotation(...)` in `src/frontend/pages/stc/home/Home.jsx` and above `setNumberOfPlayers(...)` in `PrintAndPlayScenario.jsx`.
- Leave out the reason the reviewer wanted beside each one. `CLAUDE.md` gives it, and the tests in finding 13 catch the wrong edit.

Both pages would work as they do now, and any new use of the pattern would fail lint until someone allows it on purpose.

**Why:** The two exceptions are right. React's docs recommend this pattern when the browser must show something different from the built file. Nothing shows that the owner chose to switch the rule off everywhere: the changelog says the linter was among the choices made without asking them. Two one-line exceptions cost little and keep the warning for everything else.

ESLint's docs lean the other way: they prefer settings files to comments in the code, and ask for a reason beside each exception. I chose the narrower exception because only two lines need it. This is my judgement; no repo rule covers how to switch off a lint rule.

If finding 13's tests aren't added, put a short reason after `--` on each exception. Lint's own message suggests working the value out while drawing, which is the wrong edit here.

**Found while deciding:**
- React docs, this rule — it's there to catch values that could be worked out while drawing, and it doesn't mention built pages — https://react.dev/reference/eslint-plugin-react-hooks/lints/set-state-in-effect
- React docs, `hydrateRoot` — setting state in an effect is the recommended way to show something different from the built page — https://react.dev/reference/react-dom/client/hydrateRoot
- ESLint docs — prefer settings files, use exceptions in code sparingly with a reason, and unused exceptions are reported as warnings by default. This repo's lint allows no warnings, so a leftover exception would fail — https://eslint.org/docs/latest/use/configure/rules, `package.json`
- Changelog, 2026-12-23 — ESLint was chosen while building, without asking the owner — `docs/roadmap/changelog/2026-12-23-static-site-build.md:9-13`
- Test in a copy outside the repo, 2026-12-23 — with the setting removed and the two exceptions added, lint and the format check pass
- Checked with nothing relevant: `principles.md`, `context.md`, the archive, the `code-design` skill, the GitHub API (no PR for this branch)

**Agent confidence:** 72 — the evidence favours a narrow exception, but nothing covers this case. Expecting many more pages to need the pattern, such as filters kept in the address, would favour leaving it off.

**From:** design, Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 21. Should "Checks" in `CLAUDE.md` say that raising the Node version also means updating the npm version in `package.json`?

**Context:** No visitor sees this. `.nvmrc` pins Node, and `package.json` pins npm, so every machine installs and builds with the same tools.

**Before this change:** `package.json` asked for Node 14 and npm 6.14.10. A wrong Node version only gave a warning.

**What this change does:** `.nvmrc` pins Node 26.15.1. `package.json` demands npm 11.21.3, the version that comes with that Node, and npm stops with an error if its own version is different.

**Issue:** The two files can fall out of step. Raising Node to a release with a different npm makes npm refuse to run until `package.json` is updated too.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. If the versions stop matching, npm stops straight away and names both.

**Why:** The step asks for both versions to be pinned. `CLAUDE.md` already gives the link between them: npm refuses to run unless its version is the one in `package.json`, and that version comes with the pinned Node. The error also shows the version npm has and the one it needs. A mismatch can't slip through quietly, so another sentence would cost space in every session and prevent nothing.

**Found while deciding:**
- Static site step: Node is pinned in one file, and "npm's version is pinned too" — `docs/roadmap/x-m01-back-online/x-02-static-site.md:26`
- `CLAUDE.md`, "Checks", first paragraph: already explains the refusal and where the npm version comes from — `CLAUDE.md:32`
- npm's error, run on this machine: `Invalid semver version "11.21.3" does not match "10.9.9" for "packageManager"`, then the current and required versions — `package.json:12`
- Node's release list, read 2026-12-23: 26.15.1 comes with npm 11.21.3, so the pins agree. 26.13.1 came with 11.20.0, so even a small Node update can change npm — https://nodejs.org/dist/index.json
- Docs rule: keep a line only if someone would get it wrong without it — `.claude/skills/docs-writing/SKILL.md`, "What belongs"
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, `docs/roadmap/backlog.md`, PR (none yet)

**Agent confidence:** 80 — No past call covers it. The same docs rules also ask for links between files to be written down, so the user might want the instruction spelled out.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 22. Should the site's many small script files be grouped now, noted for the lighter-images step, or left alone?

**Context:** When a visitor opens a page, the browser fetches the page, its scripts and its images. More requests can slow a page on a poor phone connection, though small files fetched together cost little.

**Before this change:** Every page loaded one script holding the code for the whole site.

**What this change does:** The build splits the code into 48 script files, and each page fetches only the ones it needs. In the ten pages I measured, that's between 7 and 19 files. Many are tiny: on the home page, 11 of the 18 are under 1 KB.

**Issue:** The extra requests might slow the first visit slightly on a slow connection. Nobody has measured it.

**Call:** leave

**Kind:** product

**Proposed:** Change nothing, and add no note to the lighter-images step. Pages keep fetching their own small set of scripts.

**Why:** The step sets no limit on requests, and splitting the code is how the chosen tool normally works. Images matter far more: the home page's scripts come to about 120 KB compressed, against about 2.6 MB of images. The lighter-images step deals with that larger part, and already has to list what every page downloads before and after. If scripts turn out to matter, that's when it would show. A note now would plan work for a problem nobody has seen.

**Found while deciding:**
- The current build: 48 script files. Scripts per page are 18 on `/`, 14 on `/stc` and 19 on the Space the Convergence gallery and rankings pages. Compressed, they come to about 117–156 KB across the ten pages I measured — `build/client`, measured 2026-12-23
- Images named in the built pages: about 2.6 MB on `/`, 5.2 MB on `/twoa` and 2 MB on `/darkham` — `build/client`, measured 2026-12-23
- The old server put one script in every page — `src/backend/renderingRoutes.js` at commit `deccbce`
- Lighter-images step: its pull request lists how much each of the 17 pages downloads, before and after — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:13`
- GitHub Pages answered over HTTP/2, which fetches many small files over one connection — `https://kenneth-siu.github.io/darkham-horror-card-images/`, checked 2026-12-23
- Design rule `yagni`: build only what the current requirement needs — `.claude/skills/code-design/SKILL.md`
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, PR (none yet)

**Agent confidence:** 82 — I didn't time a page on a slow connection or build the old site to compare. A measured delay would change the call.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 26. How should the lighter-images step describe what happens if the card placeholder gets very small?

**Context:** On the galleries and the rankings page, each card shows a grey placeholder picture until the visitor scrolls near it. A later step makes images lighter, and its notes warn whoever builds it about this picture.

**Before this change:** The note said the old site wrote the placeholder into the page once per card. That made `/stc/card-image-gallery` and `/stc/rankings` 2.6 MB each before any card image.

**What this change does:** The placeholder is now one file that every card shares, and those pages are under 100 KB. The note is rewritten to say so, and to warn that an image under 4 KB is written into the code instead.

**Issue:** The warning is right, but "once per page" is wrong and clashes with the next sentence, which says every card would hold a copy. The placeholder is 7 KB today, so this matters only if the later step shrinks it, which it may well do.

**Call:** fix

**Kind:** engineering

**Proposed:** Replace the bullet with: "The placeholder picture shown while a card loads is one small file that every card shares. The build writes an image under 4 KB straight into the page instead, once for each place that shows it. If the placeholder gets that small, a gallery page would hold a copy for every card." The site doesn't change.

I left out the reviewer's "Keep it at 4 KB or more". A very small placeholder could still be a fine choice, so the note should give the fact and let the builder decide.

**Why:** I tested the claim. With a tiny placeholder in a scratch copy, the build wrote one copy per card, never one per page. A wrong line in a step misleads the person who trusts it, and the docs rules say to correct it in the same change.

**Found while deciding:**
- My trial build on 2026-12-23, with a 69-byte placeholder: 273 copies in the HTML of `/stc/card-image-gallery` and `/stc/rankings`, 60 in `/twoa/investigators` and 54 in `/darkham/player-cards`. The card gallery page grew from 96 KB to 117 KB
- The current build: each of those cards points at the one shared placeholder file — `build/client/stc/card-image-gallery/index.html`
- Vite's documentation: images smaller than 4 KB (4096 bytes) are written into the code by default — https://vite.dev/config/build-options.html
- The placeholder is 7035 bytes — `data/cardPlaceholder.png`, used in `src/frontend/components/cardImages/CardImage.jsx`
- Docs rule: a wrong instruction is worse than a missing one — `.claude/skills/docs-writing/SKILL.md`, "Keep it true"
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, PR (none yet)

**Agent confidence:** 90 — The current wording is wrong, and a written rule says to fix it. Only the exact words are my judgement.

**From:** docs, Low, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 27. Should the finished static site step still send readers to "Checks" for the old site's build commands, now that they're gone?

**Context:** This is about the plan, not the site. The static site step is marked finished in this change. One of its notes says the old site still builds with the Node 14 commands in "Checks" in the root `CLAUDE.md`. They were needed for the "before" screenshots.

**Before this change:** "Checks" held those commands, so the note was true.

**What this change does:** It replaces "Checks" with the new site's commands, and marks the step finished without editing its text.

**Issue:** The note now points at commands that aren't there. Few people reopen a finished step. But someone comparing the new site with the old one would look here, and find commands that build the new one.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the note, but put it in the past and link to the old commands: "**The old site still built and ran before this step,** with the Node 14 commands [then in "Checks"](https://github.com/Kenneth-Siu/keyboards-and-dice/blob/820148d/CLAUDE.md#checks) in the root `CLAUDE.md`. That was checked on 22 December 2026, and all 17 pages loaded. Take the screenshots before removing it." Leave the rest of the step as it is.

**Why:** The docs rules say that when a change makes a doc wrong, the doc is fixed in the same change. No rule says finished steps are frozen: only the changelog is called a record, and this change already edits a finished step to fix a link. I'd reword the note rather than remove it, because it's the only pointer to how the old site was built. The link is to a commit already on `main`, so it will keep working.

**Found while deciding:**
- Docs rule: update a doc in the same change that makes it wrong — `.claude/skills/docs-writing/SKILL.md`, "Keep it true"
- Roadmap rules: the changelog is "a record, not a rule". Nothing says a finished step can't be edited, and they ask for links to be fixed after a rename — `docs/roadmap/CLAUDE.md`
- This change already updates the first finished step's link — `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md:17`
- The old commands are in `CLAUDE.md` at commit `820148d`, which is on `main` — https://github.com/Kenneth-Siu/keyboards-and-dice/blob/820148d/CLAUDE.md
- Past decision to reword a line in a finished step so it stayed true. It was accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 15
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), PR (none yet)

**Agent confidence:** 78 — The rule supports fixing it, but choosing to reword rather than delete is my judgement. If the user sees finished steps as fixed records, they'd leave it alone.

**From:** docs, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
