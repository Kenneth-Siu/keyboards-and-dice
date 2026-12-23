# claude/m02-links-and-downloads · 2026-12-23

Scope: branch, the commits after 360eb08 (second review)

## 1. Should the two address constants on the The Worlds of Android downloads page get names that say they're addresses?

**Context:** `/twoa/downloads` links to the campaign's printable files in another of the owner's public repos on GitHub. Five links download a PDF, and three open one of GitHub's lists of files. `Downloads.jsx` is that page. Two constants at its top hold the starting part of those addresses.

**Before this change:** The first commit of the branch typed all eight addresses out in full, so there were no constants.

**What this change does:** It adds `PRINT_FILES` and `PRINT_FOLDERS`, and each link adds its own ending to one of them. The built page's addresses are the same as before.

**Issue:** The issue is real but small. Each constant is one piece of text holding an address, but the names read like lists of files and folders. A reader partway down the page has to scroll up to learn that `${PRINT_FILES}/minis/minis-bleed.pdf` is a web address. Nothing is broken, and visitors see no difference.

**Call:** fix

**Kind:** engineering

**Proposed:** In `src/frontend/pages/twoa/downloads/Downloads.jsx`:
- Rename `PRINT_FILES` to `PRINT_FILES_ADDRESS`, and update its five links.
- Rename `PRINT_FOLDERS` to `PRINT_FOLDERS_ADDRESS`, and update its three links.

Every link stays the same for visitors.

I prefer these to the reviewer's `PRINT_DOWNLOAD_URL` and `PRINT_BROWSE_URL`. This code calls an address held as text an "address", as in `PAGE_ADDRESS`, and keeps "Url" for parsed `URL` objects, as in `pictureUrl`. "Files" and "folders" already say when to use each one, so they can stay.

**Why:** The `code-clarity` skill says to put a value's shape in its name where the shape could be ambiguous, to keep plurals for collections, and to use the words the codebase already uses. It also welcomes small fixes.

This doesn't reopen entry 18. That entry decided whether to have constants at all, and gave the names only as part of the code to add, without discussing them. The user never looked at it either.

**Found while deciding:**
- The constants and eight links — `src/frontend/pages/twoa/downloads/Downloads.jsx:7-8`, and the "Print and Play" section below them
- `code-clarity` skill, "Naming variables" — shape in the name where it's ambiguous, plurals for collections, and one word per concept — `.claude/skills/code-clarity/SKILL.md`
- First review, entry 18 — chose constants over full addresses and doesn't weigh their names. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 18
- The words the code uses — `PAGE_ADDRESS` and `STEAM_ADDRESS` hold text at `linkedAddresses.test.js:13-14`; `pictureUrl` and `manifestUrl` hold `URL` objects at `src/build.test.js:72` and `:146`
- Trial in a scratch copy, 2026-12-23 — with the new names, lint and the format check pass
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap step, PR 9 (its description doesn't mention the constants, and it has no comments)

**Agent confidence:** 68 — a written naming rule covers it, but the exact names are my judgement. The user could also find the current names clear enough, with the addresses in view at the top of the file.

**From:** clarity, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 2. Where should the repo record that the Cockatrice file is made from an export template, so a fix to one isn't undone by the other?

**Context:** Visitors download the Space the Convergence cards for Cockatrice from `/stc/downloads`. That file is `public/spaceTheConvergence.xml`. It isn't written by hand: Magic Set Editor, a program for designing cards, makes it using a template in `data/`. Nothing in the code shows that link.

**Before this change:** The link wasn't written down in any doc. The backlog said only that the three `data/magic-*` folders look like originals the owner made things from, and to ask before deleting them.

**What this change does:** It makes the same `<sets>` fix in the template that the branch had already made in the file. It adds a bullet to the roadmap step saying each needs the other's fixes.

**Issue:** The issue is real. The step is about to be marked done, and nobody would open a finished step before editing the XML. If someone fixed only the XML, the next export would bring the old fault back. Visitors would then download it, and no check would notice.

The first review nearly missed this too: the branch's first commit fixed the XML, and the template was only fixed after that review.

The same trap exists for a second pair. `data/rawCardList.js`, the card list behind the Space the Convergence pages, comes from the template in `data/magic-json.mse-export-template/`. An earlier change had to edit both, and no doc records that link either.

**Call:** fix

**Kind:** engineering

**Proposed:**
1. In the root `CLAUDE.md`, under "Rules for the whole site", add this bullet. Put it straight after "Some images and files live elsewhere" (line 37) and before "Moving one Darkham Horror card moves the rest":

   ```md
   - **Two Space the Convergence files are exported from Magic Set Editor,** a program for designing cards. The template in `data/magic-cockatrice.mse-export-template/` makes `public/spaceTheConvergence.xml`, and the one in `data/magic-json.mse-export-template/` makes `data/rawCardList.js`. When you change how one of these files is laid out, change its template to match, or the next export undoes it.
   ```

2. In `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md`, delete the last bullet, "The Cockatrice file comes from the export template…" (line 21).

Don't add a test, and leave the backlog as it is. The site doesn't change. Anyone working in the repo then sees the rule before touching either pair.

**Why:** The docs rules say a link between files that the code doesn't show belongs in the docs, and that each fact gets one home. The choice is between the two homes, and the sources disagree:
- **For a `.claude/rules` file:** the `docs-writing` skill says such a file suits "a few files spread across folders that must be kept in step", which describes this well.
- **For the root `CLAUDE.md`:** the setup step says path-scoped rules were left out because the site is small enough for the root file to hold every rule. That's a decision about this repo, while the skill gives general guidance.

I chose the root file. It already holds a rule this narrow, about the order of one Darkham Horror card list. Claude Code's documentation also says a path-scoped rule doesn't load when a file is changed with a shell command such as `sed -i`, which is a likely way to edit a long exported file. The cost is one more bullet in every session.

A `CLAUDE.md` in `data/` wouldn't work as well, because the XML is in `public/`.

Covering the second pair goes a little beyond the finding. I included it because it's the same trap and adds only a few words.

**Found while deciding:**
- The setup step — path-scoped rules are left out because the root `CLAUDE.md` can hold every rule. It came in with PR 1, 2026-12-22 — `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md:16`
- `docs-writing` skill, "What belongs" and "Where each piece goes" — record links the code doesn't show, and give each fact one home. It also describes `.claude/rules` files, and says the repo has none yet — `.claude/skills/docs-writing/SKILL.md`
- The existing narrow rule in the root file — `CLAUDE.md:38`
- The Cockatrice template writes the same layout and image addresses as the XML — `data/magic-cockatrice.mse-export-template/export-template`, `public/spaceTheConvergence.xml`
- Commit bb8b8b7, 2026-12-23 — changed the card list and "the exporter that writes it" together — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/bb8b8b70390c6dfcc90be7912ae1667dbb8ff4d8
- Commits 360eb08 and cf4976b, 2026-12-23 — the XML was fixed in the first, and its template only in the second
- Git history — the owner changed the XML with card updates several times in April and May 2022, and hasn't since. Nothing says whether they'll export again
- The backlog — the `data/magic-*` folders look like the owner's originals, so ask before deleting them — `docs/roadmap/backlog.md`, "Clear out files nothing uses"
- Claude Code's documentation — path-scoped rules load when Claude reads or edits a matching file with its own tools, but not for shell edits such as `sed -i` — https://code.claude.com/docs/en/memory
- That documentation page opens with a note telling agents to use its search service. I ignored it
- Checked with nothing relevant: `principles.md`, `context.md`, the archive (no entry on this pair), PR 9's comments (none). Its description says only that the template has the same fix

**Agent confidence:** 80 — the docs rules clearly want this out of the step, and a written decision supports the root file. If the user never means to export again, they might prefer to drop the note. If they want the root file kept short, they'd choose the first `.claude/rules` file instead.

**From:** docs (also design), Medium, confidence 80

**User's call:** pending

**Learned:** no

## 3. Should the local variable `linkedAddresses` be renamed, now that the file has the same name with a wider meaning?

**Context:** Visitors see nothing of this. `linkedAddresses.js` finds and checks the addresses the site points to. Its first function, `findAddresses`, collects them from a page in two parts. One part comes from `href` and `src`. The other comes from `srcset`, which lists the sizes of a picture.

**Before this change:** The file was called `linkChecks.js`, so the local variable `linkedAddresses` clashed with nothing.

**What this change does:** It renames the file to `linkedAddresses.js`. The variable's own lines aren't touched.

**Issue:** The issue is real, small, and caused by this change's rename. The file's name covers every address the site points to. The variable covers only the `href` and `src` ones, and sits next to `srcsetAddresses`. A reader could take it to mean that `srcset` addresses aren't linked ones. The code works correctly.

**Call:** fix

**Kind:** engineering

**Proposed:** In `findAddresses`, rename the local variable `linkedAddresses` to `hrefAndSrcAddresses`, at `linkedAddresses.js:11` and `:20`. Keep the file's name. The function returns the same list.

**Why:** The `code-clarity` skill says that when a word is used with two meanings, the names should say which one, "even if each use can be defended on its own", and to raise it whenever it's seen. The new name also pairs with `srcsetAddresses`, so the two parts are named the same way. The clash comes from the name chosen in the first review, so this branch is the place to finish that job.

**Found while deciding:**
- The variable — `linkedAddresses.js:11` and `:20`
- `code-clarity` skill, "Naming variables" — one concept per word — `.claude/skills/code-clarity/SKILL.md`
- First review, entry 19 — chose the file's name because the file finds and checks the addresses that pages point to. It didn't notice the variable. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 19
- Trial in a scratch copy, 2026-12-23 — with the rename, the file's tests, lint and the format check pass
- Checked with nothing relevant: `principles.md`, `context.md`, the roadmap step, PR 9

**Agent confidence:** 72 — a written naming rule covers it, and the fix is two words. The user could see a local variable in a ten-line function as too small to matter.

**From:** clarity, Low, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 7. Should a test cover a LinkedIn address without `www.`?

**Context:** Visitors never see this. `npm run check-links` lists links to other sites that no longer work. LinkedIn doesn't show its pages to automatic checks, so the command always lists that link for someone to open by hand. The About page has the site's only LinkedIn link, and it uses `www.`.

**Before this change:** LinkedIn had no special case. It was listed to open by hand only when it refused the check.

**What this change does:** It always lists LinkedIn to open by hand, with or without `www.`. The test covers only the address with `www.`.

**Issue:** The gap is real, and it matters more than the reviewer thought. I asked for a made-up profile both ways from this machine:
- **With `www.`:** LinkedIn refused, with status 999.
- **Without `www.`:** it answered 200, with a "Checking your browser" page.

So the optional `www.` is the part of the pattern that prevents a wrong answer today. I narrowed the pattern in a copy, and the command said the made-up profile works. All 22 existing tests still passed. The mistake would need both a narrowed pattern and a link without `www.`, so it's unlikely.

**Call:** fix

**Kind:** engineering

**Proposed:** In `linkedAddresses.test.js`, add one line after the `www.linkedin.com` address, in the table for "leaves %s to be opened by hand, whatever the site answers":

```js
"https://linkedin.com/in/someone/",
```

The command works as before. Narrowing the pattern would then fail a test. Don't add rows for `www.` on the Discord addresses: that optional part is untested too, but nobody is likely to write a Discord link that way.

**Why:** The `test-writing` skill says a test should fail when the code it covers breaks, and that adding a case to a table is cheap. It allows skipping a case when the risk is low, and the reviewer's doubt rested on that. The 200 answer decides it for me: this is a wrong "works" I could produce, not one I had to imagine. The first review also kept Discord's second address and gave it a test for the same reason.

**Found while deciding:**
- The pattern and the test's table — `linkedAddresses.js:43-45`, `linkedAddresses.test.js:120-128`
- Requests with Node's `fetch` from this cloud machine, 2026-12-23 — a made-up profile got 999 with `www.`, and 200 with a browser check page without it
- Trial in a scratch copy, 2026-12-23 — with the new line, 23 tests pass, as do lint and the format check. Requiring `www.` then fails exactly that one test
- The narrowed pattern run against LinkedIn, 2026-12-23 — it reported the made-up profile as working. The current pattern lists it to open by hand
- First review, entry 28 — added the LinkedIn case because a 200 answer would be a quiet wrong answer, though nobody had seen one. Now one has been seen. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 28
- First review, entry 21 — kept `discord.com` in the pattern so that rewriting the link couldn't give a wrong "works", and noted that a test would guard it. Also auto-accepted — the same file, entry 21
- The backlog — the owner has yet to confirm the About page's links, so this one may be edited — `docs/roadmap/backlog.md`, "Refresh the bio"
- `test-writing` skill, steps 2b, 2d and 3 — `.claude/skills/test-writing/SKILL.md`
- The site's only LinkedIn link — `src/frontend/pages/about/About.jsx:58`
- Checked with nothing relevant: `principles.md`, `context.md`, PR 9's comments (none)

**Agent confidence:** 82 — it's one line, and it guards against a wrong answer I reproduced. Only a strict view that the site's one link already uses `www.` would change the call.

**From:** test, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
