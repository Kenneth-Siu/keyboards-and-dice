# claude/m02-links-and-downloads · 2026-12-23

Scope: branch against origin/main

## 2. Should the Steam check's test also check that the request is a POST to the right address with every field Steam requires?

**Context:** Visitors never see this. `npm run check-links` is run by hand and lists links to other sites that no longer work. For the two Tabletop Simulator mods, it asks Steam's own item check whether each one still exists.

**Before this change:** There was no link checker and no test.

**What this change does:** It adds the checker, with a test for a public, missing, banned and private mod. The test replaces the network with a stand-in that answers any request. It then checks only the site name and the mod's number.

**Issue:** The issue is real. In a copy, I made three breaking edits one at a time: removing `method: "POST"`, removing `itemcount`, and changing the address's path. All 18 tests passed each time.

Each edit would stop the real check from working. Both mods would then always be listed as "open by hand". The command wouldn't fail, so nobody would be told that the check had stopped working.

**Call:** fix

**Kind:** engineering

**Proposed:** In the test for the four states of a mod, replace the two loose checks with these three:
- the full address is `https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/`;
- `method` is `"POST"`;
- `Object.fromEntries(body)` equals `{ itemcount: "1", "publishedfileids[0]": "123" }`.

The command works as before, but breaking the request now fails the test. I tried this in a copy: it passes on the current code and catches all three edits.

**Why:** The request's shape is part of the contract, because Steam refuses anything else. The `test-writing` skill asks whether a test would fail if the code had a bug, and says a stand-in must behave like the real thing. This one accepts requests that Steam refuses. Tests here may not contact other websites, so checking the request is the only automatic protection.

**Found while deciding:**
- Steam's item check, tried on 2026-12-23 — a correct POST gets the mod's details. A GET gets 405, "must be called with a HTTP POST request". A POST without `itemcount` gets 400, and a wrong path gets 404 — https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/
- Node 26, tried on 2026-12-23 — `fetch` refuses a GET with a body before sending it. `checkSteamItem` catches that and returns "open by hand" — `linkChecks.js:78-80`
- `test-writing` skill — a test must fail when the code breaks, a stand-in must act like the real thing, and tests never fetch from another website — `.claude/skills/test-writing/SKILL.md:85`, `:100`, `:64`
- Links and downloads changelog — the command asks Steam's own check rather than reading the mod's page — `docs/roadmap/changelog/2026-12-23-steam-mods-stay-and-print-version-linked.md`
- Checked with nothing relevant: `principles.md` and `context.md` (no rule or fact on this), the archive (no call the user made themselves), git history (one commit), the GitHub API (no PR)

**Agent confidence:** 90 — the test rules cover this directly, and I tested both the gap and the fix. Only a view that a command run by hand needs lighter tests would change the call.

**From:** test, High, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 3. Should the link checker keep trying a second time when a site fails once, or should that code go?

**Context:** Visitors never see this. `npm run check-links` checks about 1,115 addresses and lists the ones that fail. Someone runs it by hand and reads the list.

**Before this change:** There was no link checker.

**What this change does:** It adds the checker with a function, `fetchWithRetry`. If the connection fails, or the status is 500 or higher, it asks once more. The function has an empty `catch` with a comment inside, and two test cases cover it.

**Issue:** Both findings are real:
- **The comment:** it says what the code does next, and names no mistake that it prevents. The repo's comment rule doesn't allow that.
- **The retry:** nothing shows it's needed. I ran the checker twice against the live sites, using the already built site, and logged every request. No address failed on its first try and worked on its second.

The retry ran only for LinkedIn, once in each run. LinkedIn refuses automatic checks with status 999, which the code takes for a server error because it's over 500. So the retry's only effect was to ask LinkedIn again for nothing.

**Call:** fix

**Kind:** engineering

**Proposed:** Delete the retry, which removes the comment too:
- **`linkChecks.js`:** delete `fetchWithRetry`, and have both callers use `fetchWithTimeout`.
- **`linkChecks.test.js`:** delete the "tries again when a site %s once" cases. Give each remaining test one answer instead of two. The stand-in helper can then take a single answer.

Each address is asked once. A site that's down for a moment is listed under "Failed" with its reason, such as "status 503". The person can open the link or run the command again. This makes `linkChecks.js` about 12 lines shorter. The remaining tests passed in a copy.

If the user prefers to keep the retry, use the clarity reviewer's `.catch(() => null)` version, and stop it from retrying status 999.

**Why:** The `yagni` rule says to build only what the current requirement needs. The step asks for a command that lists the addresses that fail, and doesn't mention retrying. It also keeps the command out of the deploy, so a false alarm can't block a release. It only costs someone a click.

**Found while deciding:**
- Two logged runs of the checker, 2026-12-23 — 1,115 addresses each time and no failures. The only repeated request to the same page was LinkedIn's, with 999 both times
- `linkChecks.js:99` — only statuses under 500 skip the retry, so 999 is retried
- Links and downloads step — a command run by hand that lists failures, and is kept out of the deploy "so another site being down never stops a release" — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md:10`
- `code-design` skill, `yagni` — every part must name the current requirement it serves — `.claude/skills/code-design/SKILL.md:117`
- `code-clarity` skill — a comment must name the wrong edit it stops — `.claude/skills/code-clarity/SKILL.md:85`
- Checked with nothing relevant: `principles.md` and `context.md` (no rule or fact on this), the archive (nothing on retries, and no call the user made themselves), the changelog's list of choices made without asking (doesn't mention the retry), git history (one commit), the GitHub API (no PR)

**Agent confidence:** 76 — the design rule and both runs favour deleting it. Both runs were on the same day, from a cloud machine. False failures on a home connection, or a wish for a list that never needs a second look, would change the call to keeping it.

**From:** clarity, Medium, confidence 90; design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 5. Should `item` and `result`, the names for Steam's answer, become more specific?

**Context:** Visitors never see this. When the link checker asks Steam about a mod, Steam sends back a small record. One of its fields is called `result`, a number where 1 means Steam found the mod.

**Before this change:** There was no link checker.

**What this change does:** It keeps the record in a variable called `item`, and reads the number into a variable called `result`.

**Issue:** The issue is real but small. The repo's naming rule lists both words as names not to use. `result` is the less clear of the two, because it reads like the outcome of the check when it's really Steam's code number. Steam's own field name has to stay where the code reads it, but the variable can have a better name.

**Call:** fix

**Kind:** engineering

**Proposed:** In `linkChecks.js`:
- Rename `item` to `itemDetails` in `checkSteamItem`.
- In `judgeSteamItem`, read the fields as `{ result: resultCode, banned, visibility }`, and use `resultCode` below.

In `linkChecks.test.js`, rename the test's `item` to `itemDetails`. Its test data keeps Steam's field name, `result`. The message can stay as "with result 9", so nothing the command prints changes.

**Why:** The naming rule says "No generic names" and lists `result` and `item`. Renaming the field as it's read keeps Steam's name visible once and gives the rest of the code a clear one. `itemDetails` also matches Steam's own name for the list, `publishedfiledetails`.

**Found while deciding:**
- `code-clarity` skill — no generic names, with `result` and `item` both listed — `.claude/skills/code-clarity/SKILL.md:27`
- Steam's real answer, 2026-12-23 — the record has a `result` field: 1 for a mod that exists, 9 for one that doesn't — https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/
- The fixes in progress in the main folder — they already rename the matching constant to `STEAM_FOUND_RESULT_CODE`, so `resultCode` matches it — `linkChecks.js:2`
- Evidence for leaving it: `SubNavBar.jsx`, which is older code, uses `item` for a menu item — `src/frontend/components/navBars/SubNavBar.jsx:9`
- An earlier naming call went the same way, `address` in `CanonicalLink`. It was accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-domain.md`, entry 6
- Checked with nothing relevant: `principles.md`, `context.md`, git history (one commit), the GitHub API (no PR)

**Agent confidence:** 86 — a written rule covers both words. The rule doesn't say what to do with a name that comes from another service, so the user might be happy to leave `result`.

**From:** clarity, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 6. Should the loop that checks addresses, eight at a time, move out of `checkAll` into its own named function?

**Context:** Visitors see nothing of this. `npm run check-links` is a command run by hand. It builds the site, then checks about 1,100 addresses on other sites. `checkAll` in `checkLinks.js` runs eight checks at once, so the command doesn't take too long or flood one site.

**Before this change:** There was no link checker.

**What this change does:** `checkAll` copies the addresses into a waiting list. It then starts eight workers, which each take the next address until none are left. The worker is written inline: a `while` loop, inside an async function, inside `Array.from`, inside `Promise.all`. All eight add to one shared list of results.

**Issue:** The finding is real but small. The code works. To see that it means "eight workers share one waiting list", a reader has to unpack three layers at once. This only matters to whoever edits the command next.

**Call:** fix

**Kind:** engineering

**Proposed:** Move the loop into a named function below `checkAll`. Have it return its own results, rather than filling a list passed in as the reviewer suggested:

```js
async function checkAll(addresses) {
    const waitingAddresses = [...addresses];
    const checksByWorker = await Promise.all(
        Array.from({ length: CHECKS_AT_ONCE }, () => takeAndCheckAddresses(waitingAddresses)),
    );
    return checksByWorker.flat().sort((first, second) => first.address.localeCompare(second.address));
}

async function takeAndCheckAddresses(waitingAddresses) {
    const checks = [];
    while (waitingAddresses.length > 0) {
        const address = waitingAddresses.shift();
        checks.push({ address, ...(await checkAddress(address)) });
    }
    return checks;
}
```

The command still runs eight checks at once and prints the same report. "Take" in the name says that the function removes addresses from the list it's given.

**Why:** The `code-clarity` skill says nesting deeper than about two levels means restructure, and that each function should stay at one level of detail. It also asks for side effects to show in the name, and prefers fewer of them. That's why each worker returns its results instead of changing two lists.

**Found while deciding:**
- The nested loop — `checkLinks.js:40-52`
- `code-clarity` skill, "Function structure" and "Naming functions" — the nesting, one-level and side-effect rules — `.claude/skills/code-clarity/SKILL.md`
- Two past calls to move mixed-level code into named functions. Both were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 32, and `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 11
- Trial in a scratch copy with a pretend `checkAddress`, 2026-12-23 — old and new each checked 100 addresses once, never more than eight at a time, and the start of the sorted output matched. Lint and the format check passed
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step. The branch has no PR yet

**Agent confidence:** 72 — a written rule covers nesting, but the function is only 12 lines, and the user might find it readable as it is.

**From:** clarity, Medium, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 7. Should the comment warning against judging a Steam page by its text stay, now that a test fails if someone does that?

**Context:** Visitors never see this. Every Steam workshop page contains a hidden notice saying the item was removed, even when it wasn't. An earlier version of the roadmap step believed that notice and wrongly said both mods were gone.

**Before this change:** There was no link checker. The roadmap step held the wrong claim.

**What this change does:** It asks Steam's item check instead of reading the page. A one-line comment above `checkSteamItem` says why the page can't be trusted. The roadmap step and the changelog now explain it too.

**Issue:** The finding is real. In a copy, I rewrote the function to read the page and look for "removed". The four tests about a mod's state failed, and so did the one for when Steam doesn't answer. The test names say that Steam's item check should be asked, but nothing in the failure mentions the hidden notice.

**Call:** fix

**Kind:** engineering

**Proposed:** Delete the comment. Put the rule in the test's name, so a failure states it: "judges a %s workshop item by asking Steam's item check, not by its page, as: %s". The command works as before. The reason stays in the changelog and the roadmap step.

**Why:** The comment names a real mistake, but the `code-clarity` skill says to drop a comment when a check already catches the wrong edit, and to delete when in doubt. The tests are quick, so the skill's exception for slow or distant checks doesn't apply. Finding 2 makes the same test stricter, so it protects this better still.

The skill also says a test name should describe the behaviour, not the reason for the test. That's why the new name says "not by its page" and leaves the hidden notice out.

**Found while deciding:**
- `code-clarity` skill — drop a comment when a check catches the edit, and delete when in doubt — `.claude/skills/code-clarity/SKILL.md:94`, `:97`
- `code-clarity` skill, pointing the other way — a rejected alternative may stay as one line with its reason — `.claude/skills/code-clarity/SKILL.md:127`
- `code-clarity` skill — test names describe behaviour, not why the test exists — `.claude/skills/code-clarity/SKILL.md:129`
- The reason, already written down twice — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md:18`, `docs/roadmap/changelog/2026-12-23-steam-mods-stay-and-print-version-linked.md:5`
- Steam's page for one of the mods, 2026-12-23 — it still contains the removal notice, while Steam's item check finds the mod — https://steamcommunity.com/sharedfiles/filedetails/?id=2560750339
- The closest past call, deleting the comment against `loading="lazy"` because a test catches it. It was accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 10
- Checked with nothing relevant: `principles.md`, `context.md`, git history (one commit), the GitHub API (no PR)

**Agent confidence:** 72 — the rule points to deleting it. This trap has already caught someone once, and the failing test doesn't explain the hidden notice, so the user may prefer to keep one line beside the code.

**From:** clarity, Medium, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 11. Should a test cover a site that never answers, and should it also check that the checker sets a time limit?

**Context:** Visitors never see this. The link checker gives each site 30 seconds to answer. If a site takes longer, the command should list it as failed, with the reason, and move on.

**Before this change:** There was no link checker.

**What this change does:** It adds the time limit, and a function that writes the reason for a failure. Some errors carry a second, underlying error, and the function adds that in brackets. Others, including a timeout, have none.

**Issue:** The issue is real. Only an error with an underlying cause is tested. In a copy, I made two breaking edits, one at a time:
- **Always reading the cause:** a real timeout would then crash the command instead of being listed. All 18 tests passed.
- **Removing the time limit:** a silent site could hold up the command for longer than 30 seconds. All 18 tests passed.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one test, "says when a site never answers". The stand-in for the network fails with `new Error("The operation was aborted due to timeout")`, which has no cause. The test expects:
- the verdict `FAILED`, with that message as the reason;
- `fetch.mock.calls[0][1].signal` to be an `AbortSignal`.

Don't check the 30 seconds itself. The command works as before.

If the retry stays (finding 3), the stand-in has to fail twice. If it goes, once is enough.

Don't use the reviewer's `DOMException` as written. In this repo's test setup it doesn't count as an `Error`, so the helper returns it as an answer instead of failing with it, and the test fails. A plain `Error` avoids changing the helper, and the code only reads the message and the cause.

**Why:** The `test-writing` skill says every fallback is a case of its own, and "no cause" is one. Checking the signal is right here because the time limit is what the code promises, and a stand-in for the network can't show it any other way. Checking the number would only repeat the constant.

**Found while deciding:**
- `test-writing` skill — every fallback is its own case, and a test must fail when the code breaks — `.claude/skills/test-writing/SKILL.md:43`, `:85`
- `test-writing` skill, pointing the other way — checking a call is right only when the call is the contract — `.claude/skills/test-writing/SKILL.md:87`
- Node 26, tried with a local server that never answers, 2026-12-23 — the real error says "The operation was aborted due to timeout" and has no cause
- Trial in a copy, 2026-12-23 — a version of this test that used a `DOMException` and an adjusted helper passed on the current code with the retry removed, and caught both breaking edits. I didn't run the plain `Error` version, but the existing tests already use ordinary errors with the same helper
- The code — `linkChecks.js:109-115`; the helper — `linkChecks.test.js:113-119`
- Checked with nothing relevant: `principles.md` and `context.md` (no rule or fact on this), the archive (no call the user made themselves), git history (one commit), the GitHub API (no PR)

**Agent confidence:** 84 — the rule on fallbacks covers the missing cause directly. Checking the signal is less certain: the user may see it as an implementation detail and want only the message checked.

**From:** test, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 15. Should `keepOutsideAddresses` get a name that also says it removes duplicates, and should its sort go?

**Context:** Visitors see nothing of this. The link checker gathers every address in the built pages and the Cockatrice file. `keepOutsideAddresses` in `linkChecks.js` turns that into the list to check.

**Before this change:** The function didn't exist.

**What this change does:** The function completes each address, keeps only web addresses on other sites, drops the part after `#`, removes duplicates and sorts the list. `checkAll` in `checkLinks.js` later sorts the results again.

**Issue:** Both halves are real, and small.
- "Keep" suggests a plain filter, but the list comes back with fewer entries, and some are changed.
- The first sort has no effect on the report, because checks finish in any order and `checkAll` sorts them at the end. It only changes the order in which sites are asked.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename it to `findUniqueOutsideAddresses` in the function, `checkLinks.js` and the test, and delete `.sort()`. The command checks the same addresses and prints the same sorted report.

**Why:** The `code-clarity` skill says a name is wrong if the return value would surprise someone who reads only the call.
- **"Unique"** covers the surprising part. Dropping the part after `#` serves that too, because two links to different parts of one page are one address to check. The test's description already spells that out, so the name needn't.
- **"Find" and "Addresses"** match the neighbours, `findAddresses` and `findCardPictureAddresses`. The skill asks for one word per idea. I'd avoid the reviewer's `Urls`, because the function returns text and this file calls that an address.
- **The sort** serves no current need.

**Found while deciding:**
- The function — `linkChecks.js:27-33`
- The second sort, which sets the order of the report — `checkLinks.js:51`
- The test expects a single address, so it doesn't rely on the sort — `linkChecks.test.js:39-51`
- `code-clarity` skill, "Naming functions" and "One word per concept" — `.claude/skills/code-clarity/SKILL.md`
- A past call to make an unclear name say more. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-deploy.md`, entry 6
- Trial in a scratch copy, 2026-12-23 — this file's tests, lint and the format check passed with both changes
- Checked with nothing relevant: `principles.md`, `context.md`, the roadmap step. The branch has no PR yet

**Agent confidence:** 75 — removing the sort is close to certain. The exact name is my choice.

**From:** clarity, Low, confidence 50; design, Low, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 18. Should the print repo's address be written once at the top of the The Worlds of Android downloads page, or stay typed out in all eight links?

**Context:** `/twoa/downloads` now links to the campaign's printable files, which are in another of the owner's public repos on GitHub. `Downloads.jsx` is that page. Five links go straight to a PDF. Three open one of GitHub's lists of files.

**Before this change:** The section only said "Coming soon, once it's out of beta", so the address wasn't in the code.

**What this change does:** It adds eight links, each with its full address. The five PDF links start with the same 86 characters or so, and the three folder links share another long start.

**Issue:** The repeat is real, but nothing is broken. The repo's owner, name and branch are one fact, typed eight times. If the repo is renamed or its branch changes, all eight need the same edit, and a missed one could become a dead link. `npm run check-links` would find a dead link, but only when someone runs it. The long addresses also make the page's words harder to pick out in the code.

**Call:** fix

**Kind:** engineering

**Proposed:** Add two constants under the imports in `src/frontend/pages/twoa/downloads/Downloads.jsx`:

```js
const PRINT_FILES = "https://raw.githubusercontent.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/main";
const PRINT_FOLDERS = "https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/tree/main";
```

- Each link then adds only its own part, such as `` href={`${PRINT_FILES}/minis/minis-bleed.pdf`} ``.
- Keep the constants in this file, because no other page uses them.
- Leave `/darkham/downloads` alone, because this change doesn't touch it.
- The built page's addresses stay exactly the same.

**Why:** The design rule `one-fact-one-home` says to keep one copy of a value that several places must agree on, however few copies there are. The repo's name would still appear twice, but on neighbouring lines, so nobody would change one and miss the other. The habit on `/darkham/downloads` is weaker evidence: it has three links, not eight, and no comment or commit says the repeat was chosen.

**Found while deciding:**
- The eight addresses — `src/frontend/pages/twoa/downloads/Downloads.jsx:57-113`
- Design rules — `one-fact-one-home` covers this, and `find-the-documented-home` says something only one page needs stays in that page's folder — `.claude/skills/code-design/SKILL.md`, "Where values live"
- The existing habit: three links to the other image site, each written in full — `src/frontend/pages/darkham/downloads/Downloads.jsx`, "Print and Play"
- The link command reads the built pages, so it checks the finished addresses whether or not the code uses constants — `checkLinks.js:24-28`
- GitHub's documentation — a renamed repo's old web addresses redirect, unless a new repo takes the old name. It doesn't say whether the raw file addresses do the same — https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository
- Past call the same way: the site's name, typed into 18 titles, was moved to one home. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-accessibility.md`, entry 21
- Past call the other way: a repeated folder name stayed, because the fix couldn't give it one home and tests caught a mismatch. Neither reason applies here. Also auto-accepted — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, roadmap step, git history. The branch has no PR.

**Agent confidence:** 72 — a written design rule covers it, but the benefit is small. A preference for full addresses that can be searched for and clicked in the code would change the call.

**From:** design, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 19. Should `linkChecks.js` be renamed so it isn't mixed up with `checkLinks.js`, and to what?

**Context:** Visitors see nothing of this. The link checker is two files side by side at the top of the repo. `checkLinks.js` is the command that `npm run check-links` runs. `linkChecks.js` holds the functions it uses. The test of the built site, `src/build.test.js`, also uses one of them, `findAddresses`.

**Before this change:** Neither file existed.

**What this change does:** It adds both files, and `linkChecks.test.js` for the second.

**Issue:** The finding is real. The names are the same two words swapped, so neither says which file is the command and which is the library. Someone could easily open or import the wrong one. Importing `checkLinks.js` by mistake would start the whole check, because its code runs as soon as it loads.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename `linkChecks.js` to `linkedAddresses.js`, and its test to `linkedAddresses.test.js`. Update the three imports: in `checkLinks.js`, the renamed test and `src/build.test.js`. Keep `checkLinks.js`, because it matches the command's name. No doc names the library file, so none needs changing.

**Why:** The `code-clarity` skill says to name a file after what it holds, using a noun for the thing it's about. This file finds and checks the addresses that pages point to. The reviewer's `outsideAddresses.js` doesn't quite fit: `findAddresses` returns the site's own addresses too, and `src/build.test.js` uses it for exactly those.

The reviewer raised this as a design finding, but it's really about naming. The `code-design` skill leaves names to `code-clarity`, which supports the change.

**Found while deciding:**
- The command, whose code runs on load — `checkLinks.js:18-24`
- `src/build.test.js` imports `findAddresses` and keeps only the site's own addresses — `src/build.test.js:9` and `:182-187`
- The npm command that `checkLinks.js` matches — `package.json:22`
- `code-clarity` skill, "Naming functions" — modules are nouns, and a file is named after what it holds — `.claude/skills/code-clarity/SKILL.md`
- A search of the repo — only code imports name the library file. `CLAUDE.md` and the roadmap name the npm command instead
- Checked with nothing relevant: `principles.md`, `context.md`, the archive. The branch has no PR yet

**Agent confidence:** 68 — the names are plainly easy to confuse, but the new name is my judgement, and the user may prefer another.

**From:** design, Low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 21. Should the Discord check match only `discordapp.com`, the address the site uses, or keep matching `discord.com` too?

**Context:** The About page links to the owner's Discord profile, at `discordapp.com`. Discord gives the same answer whether or not a person exists, so the link checker lists that link for someone to open by hand. Visitors see nothing of the checker.

**Before this change:** There was no link checker.

**What this change does:** `checkAddress` treats a profile address on `discordapp.com` or `discord.com`, with or without `www.`, as one to open by hand.

**Issue:** It's true that the site uses only one of the four. But narrowing the check would set a trap. `discordapp.com` is Discord's old name and now sends people to `discord.com`. If someone updated the link to the new name, a strict check would stop recognising it. The command would then say the profile works, even if it didn't exist, and nothing would show the mistake.

**Call:** leave

**Kind:** engineering

**Proposed:** Leave the pattern as it is. The link is listed to open by hand under either name. If finding 28 is fixed as proposed, its test table includes a `discord.com` address, so a test would fail if someone narrowed the pattern.

**Why:** The `yagni` rule is aimed at building features nobody needs yet. This is one pattern for one site that has two names, and it adds no option or extra branch. Narrowing it saves a few characters. In return, the command could give a wrong "works" after an ordinary link update, and wrong answers are what this command exists to prevent.

**Found while deciding:**
- The pattern — `linkChecks.js:40`
- The only Discord link on the site, on `discordapp.com` — `src/frontend/pages/about/About.jsx:81`
- A request to that link, 2026-12-23 — `discordapp.com` redirects permanently to the same profile path on `discord.com`, which answers 200
- The roadmap step — Discord gives the same answer for people who don't exist, so the link is checked by hand — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md`, "By hand"
- The backlog — the owner has yet to confirm the About page's links, so this one may be edited — `docs/roadmap/backlog.md:13`
- `yagni` rule — `.claude/skills/code-design/SKILL.md`
- Checked with nothing relevant: `principles.md`, `context.md`, the archive. The branch has no PR yet

**Agent confidence:** 80 — the redirect makes the wider pattern useful. Only a strict reading of `yagni` would change the call.

**From:** design, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 24. Should the mini cards line on the The Worlds of Android downloads page also name the Cyberspace/Meatspace helper cards?

**Context:** Someone printing the campaign from `/twoa/downloads` chooses between two PDFs of mini cards. The page tells them what's inside before they open one.

**Before this change:** The page had no print files, only "Coming soon, once it's out of beta".

**What this change does:** It adds the line "The mini cards, for the investigators and their cyber avatars", with links to the versions with and without bleed.

**Issue:** The finding is real. Both PDFs also hold four helper cards, with "Cyberspace" on one side and "Meatspace" on the other. The page doesn't mention them anywhere. A visitor who doesn't need minis could skip the file without knowing the helper cards are in it. Someone who prints it won't know from the page what those four cards are.

**Call:** fix

**Kind:** product

**Proposed:** Change the start of the line to:

> The mini cards, which are the investigators, their cyber avatars and four Cyberspace/Meatspace helper cards:

The links and "Both fit A4 and Letter." stay as they are. Don't explain what the helper cards do, because none of the sources I read say.

**Why:** The step says the page "says what's in" the print version, and the owner's own README lists all three kinds of card. The line reads as a full list, so leaving one out misleads.

**Found while deciding:**
- The print repo's README, under "Minis" — both versions include all the cyber avatars, all the investigators and four helper cards — https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android#minis
- The PDFs themselves, viewed 2026-12-23 — each has two helper cards on its first sheet and two on its second — https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/tree/main/minis
- The same repo's folder of single card pictures — no file is named after the helper cards, so the minis PDFs may be the only place to get them. I didn't look through every page of the other PDFs — https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android/tree/main/individual-cards
- The step — the page should say what's in the print version. That line was written in this branch, so it shows the plan rather than the owner's own words — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md:11`
- The current line — `src/frontend/pages/twoa/downloads/Downloads.jsx:79`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, archive, git history. The branch has no PR.

**Agent confidence:** 90 — the owner's README lists these cards, and they're in both files. Only the exact words are my judgement.

**From:** correctness, Low, confidence 100; design, Low, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 25. Should the The Worlds of Android downloads page tell people which edge to flip on when they print the cards double-sided?

**Context:** The card PDFs on `/twoa/downloads` alternate: a page of fronts, then a page of the matching backs. When someone prints on both sides, their print window asks whether to flip on the long edge or the short edge.

**Before this change:** The page had no print files and no printing advice.

**What this change does:** It says: 'Print all of the cards at "actual size", and center them on the page. The fronts and backs then line up if you print double-sided.'

**Issue:** The finding is real. The page promises that the sides line up, but that's only true with one of the two flip settings.
- **How the files are laid out:** each page of backs is the page of fronts mirrored left to right, and still upright. On an upright sheet, that needs "flip on long edge".
- **What goes wrong:** with "flip on short edge", the backs come out upside down and in the wrong rows. On the first investigators sheet of the A4 and no-bleed files, one investigator's front would get an ordinary card back.
- **The Letter version has an extra trap:** its pages are 8.2 by 7.5 inches, wider than they are tall. They fit Letter paper either way round, so a print window may turn the paper sideways. The right setting is then the short edge.

A wrong choice wastes ink, card and time, because a full set is hundreds of pages.

**Call:** fix

**Kind:** product

**Proposed:** Replace the paragraph with:

> Print all of the cards at "actual size", and center them on the page. To print double-sided, choose portrait and "flip on long edge", so that each back lines up with its front. Print one sheet first to check.

This works for all three versions of the cards and for the minis, because every one of them fits upright paper. Leave the campaign guide's advice alone.

**Why:** The page already promises that the sides line up, so it should give the setting that makes that true. Naming portrait covers the Letter trap without explaining it. Printers do differ, and the test sheet covers that. The owner already gives that same advice on `/darkham/downloads`, which suggests a page "as a test run".

**Found while deciding:**
- The PDFs, viewed 2026-12-23 — I looked at the first investigators sheets of all three card versions, and every page of both minis files. All have backs mirrored left to right and upright — https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android
- Page sizes of all 72 card PDFs — A4 with bleed is 590.4 x 806.4 points, Letter with bleed 590.4 x 537.6, and no bleed 540 x 756. Letter paper is 612 x 792 points
- The print repo's README, under "Cards" — print at actual size and centered, and the cards line up for double-sided printing. It doesn't mention which edge to flip on — https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android#cards
- The owner's earlier wording on the other downloads page — print one page as a test run, because setups differ — `src/frontend/pages/darkham/downloads/Downloads.jsx`, first added in https://github.com/Kenneth-Siu/keyboards-and-dice/commit/4bca4e0, 2022-04-02
- Adobe's help — Acrobat's print window has "Print on both sides of paper", and then a choice of edge to flip on — https://helpx.adobe.com/acrobat/kb/print-double-sided-acrobat-reader.html
- The step — the page should explain how to print the campaign — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md:11`
- The current words — `src/frontend/pages/twoa/downloads/Downloads.jsx:129-132`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, archive, backlog. The branch has no PR.

**Agent confidence:** 84 — the layout of the files settles which edge is right for portrait. Nobody has printed a sheet to confirm it, and some print windows use other names, such as "long-edge binding". The owner saying the README's shorter advice is enough would change the call.

**From:** correctness, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 28. Should the link checker always list LinkedIn to open by hand, or only when LinkedIn refuses the check?

**Context:** The About page links to the owner's LinkedIn profile. The link checker reports that link to whoever runs the command. Visitors see nothing of the checker.

**Before this change:** There was no link checker.

**What this change does:** LinkedIn gets no special case. The command asks for the page and lists it to open by hand only because LinkedIn answers with a refusal, such as status 999 or 429. Any 200 answer counts as working.

**Issue:** This is a possible problem, not one anyone has seen. If LinkedIn answered with a sign-in page and status 200, the command would say the profile works without having seen it. Every answer so far came from a cloud machine. LinkedIn may treat a home connection differently, and that's where the owner might run the command. The result would be a quiet wrong answer about one link.

**Call:** fix

**Kind:** engineering

**Proposed:** Add a case to `checkAddress`, after the Discord one:

```js
if (/^(www\.)?linkedin\.com$/.test(hostname)) {
    return { verdict: OPEN_BY_HAND, reason: "LinkedIn doesn't let automatic checks see its pages" };
}
```

Turn the Discord test into one table with three addresses: a `discordapp.com` profile, a `discord.com` profile and a LinkedIn profile. Each must be left to open by hand even when the site answers 200. Keep 999 in `REFUSAL_STATUSES`, because it does no harm and still suits any other site that answers that way.

LinkedIn would then always be on the list to open by hand, wherever the command runs. The cost is that the command can never report a missing profile, even if LinkedIn would have admitted it.

**Why:** The step names LinkedIn as a site the command can't judge, and the changelog says the command lists those for someone to open. Today that depends on which answer LinkedIn happens to give. LinkedIn also refused a made-up profile when I tried one, so its answer said nothing about whether the person exists. That's the same reason Discord has a special case.

The other side is `yagni`: no run has shown a wrong answer. I chose the fix because it's three lines, it makes a written requirement always true, and nobody would notice the mistake if it happened. That weighing is my judgement.

**Found while deciding:**
- The roadmap step — LinkedIn refuses automatic checks, so the owner opens it by hand — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md`, "By hand"
- The changelog — the command lists the links it can't judge for someone to open — `docs/roadmap/changelog/2026-12-23-steam-mods-stay-and-print-version-linked.md:11`
- The code — any 200 counts as working, and only Discord is always left to a person — `linkChecks.js:40-43` and `:56-64`
- Requests with Node's own `fetch` from this cloud machine, 2026-12-23 — the site's LinkedIn address and a made-up profile both got 429, and the real address without its last slash got 999. None got 200
- `yagni` rule — `.claude/skills/code-design/SKILL.md`
- Trial in a scratch copy, 2026-12-23 — the new case and the three-address test passed, with lint and the format check
- Checked with nothing relevant: `principles.md`, `context.md`, the archive. The branch has no PR yet. I didn't look for LinkedIn documentation on this

**Agent confidence:** 62 — the step's wording supports it, but the wrong answer has never been seen, so the user could reasonably leave it. Running the command from a home connection would settle whether LinkedIn ever answers 200.

**From:** correctness, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
