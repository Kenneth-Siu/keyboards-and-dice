# claude/m01-deploy · 2026-12-23

Scope: uncommitted

## 3. Should the new canonical-address test build its expected web address in a way that also works on Windows?

**Context:** A visitor sees nothing of this. Each page now has a hidden tag telling search engines its real address, such as `https://www.keyboardsanddice.com/about/`. `src/build.test.js` builds the site twice, once for each address it may be served from. It then checks that tag on all 17 pages in both builds.

**Before this change:** The pages had no such tag and there was no test for it. The older tests in this file use Node's `path.join` too, but only to find files on disk, where Windows accepts either kind of slash.

**What this change does:** It adds a test that uses `path.join(address, "/")` to build part of a web address, then compares the result exactly.

**Issue:** The problem is real, and this change introduces it. On Windows, `path.join("/about", "/")` gives `\about\`. The test would then expect `https://www.keyboardsanddice.com\about\`, while the page correctly says `https://www.keyboardsanddice.com/about/`. All 34 cases would fail although the site is right. The published site isn't at risk, because the workflow and cloud sessions run on Linux. It only matters when someone runs `npm test` on Windows.

**Call:** fix

**Kind:** engineering

**Proposed:** On line 50 of `src/build.test.js`, change `path.join(address, "/")` to `path.posix.join(address, "/")`. `path.posix` always uses forward slashes, on any system. The test would check exactly what it checks now, and give the same answer on Windows as on Linux. Leave the other `path.join` calls alone, because they are file paths.

**Why:**
- The repo's rules say to run `npm test` before every push. They cover local sessions on the owner's own computer as well as cloud sessions on Linux, so the checks should work in both.
- The question doesn't need settling first. The fix is one word, and it's right on any system, because a web address isn't a file path.
- An earlier review reached the same call on a build command that would have failed on Windows. That call was accepted without the user looking at it, so it shows only what was proposed before.
- This goes with finding 4. Both are about the checks giving the same answer on Windows, so they should be decided the same way.

**Found while deciding:**
- Test, 2026-12-23 — I ran Node's Windows version of `path.join` on Linux. It gave `\`, `\about\` and `\stc\rankings\`. `path.posix.join` gave `/`, `/about/` and `/stc/rankings/`. I couldn't run the whole test suite on Windows, so I can't say whether anything else there fails.
- The tag itself — `CanonicalLink` puts the address together from plain text with forward slashes, so the page is right on every system — `src/frontend/components/CanonicalLink.jsx:3-12`
- Node's documentation — `path.join` uses the separator of the system it runs on, and `path.posix` gives the forward-slash version everywhere — https://nodejs.org/api/path.html
- Root `CLAUDE.md`, "Checks" — `npm test` is one of the commands to run before a push — `CLAUDE.md:37`
- `workflow.md` — the user also works in local sessions on their own computer — `.claude/workflow.md:7`
- Archive, 2026-12-22, entry 29 — proposed changing a build command so it would also work on Windows. It was auto-accepted, so it isn't evidence of the user's own view — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md:600`
- Checked with nothing relevant: `principles.md` and `context.md` (no rule or fact on this), the deploy step, comments on earlier pull requests. This branch has no pull request yet.

**Agent confidence:** 90 — No principle or past call by the user covers this directly. If nobody ever runs the tests on Windows, the change is unneeded but harmless.

**From:** correctness, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 4. Should `.gitattributes` also fix the line endings of the new workflow file, and which other file types should it cover?

**Context:** A visitor sees nothing of this. Text files end each line in one of two ways, the Unix way or the Windows way. Prettier, which checks the code's formatting, accepts only the Unix way here. Git on Windows is often set to convert files to Windows endings when it downloads them. `.gitattributes` tells Git to keep Unix endings for the file types it lists.

**Before this change:** `.gitattributes` listed `.js`, `.jsx`, `.json`, `.css` and `.scss`. Of the files Prettier checks, only `public/site.webmanifest` was left out. So `npm run format:check` would already fail on a Windows copy with that conversion switched on. The plan-format hook, `.claude/hooks/check-plan-format.sh`, wasn't covered either.

**What this change does:** It adds the repo's first `.yml` file, `.github/workflows/check-and-deploy.yml`, which Prettier checks. It also adds a second shell script, the saved copy of the cloud environment's setup script. It doesn't change `.gitattributes`.

**Issue:** The problem is real. With Git's conversion on, `npm run format:check` reports the workflow file and `site.webmanifest` as badly formatted, though nobody has edited them. The `.yml` half comes from this change, and the `.webmanifest` half is older. Shell scripts have a separate problem: Prettier doesn't check them, but they don't run on Linux with Windows endings. The published site isn't at risk, because the workflow runs on Linux.

**Call:** fix

**Kind:** engineering

**Proposed:** Add three lines to `.gitattributes`:

```
*.yml text eol=lf
*.webmanifest text eol=lf
*.sh text eol=lf
```

- **`.yml` and `.webmanifest`** make the format check pass on Windows without anyone changing a setting. Fixing only `.yml` would leave the check failing because of the other file.
- **`.sh`** keeps the plan-format hook working in a local session. It also keeps the setup script safe to copy into the cloud environment's settings, as its notes describe.

Don't use one rule for every file, such as `* text=auto eol=lf`, although Prettier's documentation suggests it. The repo has 23 committed files with Windows endings, including the Cockatrice download `public/spaceTheConvergence.xml`. That rule would make Git want to rewrite them, which has nothing to do with this step.

**Why:**
- `.gitattributes` was added in the same commit that formatted the whole site with Prettier. It lists the file types Prettier checks here, so its purpose appears to be keeping the format check steady. A new checked file type belongs in that list.
- The format check is one of the commands to run before every push, in local sessions as well as cloud ones.
- Stopping at these three types is my judgement. The first two are every type Prettier checks that isn't covered yet. The third stops working with the wrong endings.
- This goes with finding 3. Both keep the checks giving the same answer on Windows.

**Found while deciding:**
- Test, 2026-12-23 — I made a copy of the repo with Git's Windows conversion switched on, and gave the workflow file Windows endings. `prettier --check .` failed on exactly two files: `check-and-deploy.yml` and `site.webmanifest`. In a second copy with the three lines added, all files passed. Both tests ran on Linux, not on a Windows computer.
- Test, 2026-12-23 — with Windows endings, the plan-format hook failed on Linux on a correct plan, both when run directly and through `bash`. With Unix endings it passed. I couldn't test Git Bash on Windows, which may behave differently — `.claude/hooks/check-plan-format.sh:2`
- `.gitattributes` and its history — five file types, added on 2026-12-22 in "Format the whole site with Prettier". The message doesn't give the reason for the file — `.gitattributes:1-5`, https://github.com/Kenneth-Siu/keyboards-and-dice/commit/deccbceb3aa5a5c4cb11f88c3ccbf0484efaf8b6
- Prettier's documentation — it expects Unix endings by default, warns that Windows users can change them by accident, and recommends `.gitattributes` to prevent it — https://prettier.io/docs/options#end-of-line
- The setup script's notes — the file is a copy of what's on claude.ai, and the two are kept in step by hand — `.claude/cloud-environments/keyboards-and-dice-cloud.md:3`
- Root `CLAUDE.md`, "Checks" — `npm run format:check` is one of the commands to run before a push — `CLAUDE.md:37`
- Archive, 2026-12-22, entry 29 — proposed making a documented command work on Windows too. It was auto-accepted, so it isn't evidence of the user's own view — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md:600`
- Checked with nothing relevant: `principles.md` and `context.md` (no rule or fact on this), the deploy step, comments on earlier pull requests. This branch has no pull request yet.

**Agent confidence:** 85 — The fix is tested and has no effect on Linux. The less certain part is how much to cover: the user might want only the `.yml` line here, since the `.webmanifest` gap and the hook are older than this change.

**From:** correctness, Low, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 5. Should the "Page Not Found" page keep its special case of giving search engines no real address, and does that need a comment?

**Context:** Each page carries a hidden note for search engines, a "canonical link", saying where the real copy of the page lives. A person reading the page never sees it. `CanonicalLink`, in `src/frontend/components/CanonicalLink.jsx`, writes the note. GitHub Pages shows one file, `404.html`, for every address that doesn't exist.

**Before this change:** No page had this note.

**What this change does:** All 17 pages name their address on `www.keyboardsanddice.com`. The Page Not Found page has no note, because `CanonicalLink` checks for an unknown address and then writes nothing. A test in `src/build.test.js` checks that.

**Issue:** The reviewer is right that this makes little difference. Google ignores what's on a page that answers with a 404. The deploy step only asks for the real address of the site's pages, and doesn't mention the Page Not Found page. The code also doesn't say why the check is there.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The 17 pages keep their note, the Page Not Found page keeps having none, and the test stays. Add no comment.

**Why:**
- **The check stops the site from publishing something false.** I took it out in a scratch copy and built the site. `404.html` then said its real address was `https://www.keyboardsanddice.com/404/`, a page that doesn't exist. After the page loaded at another wrong address, that false note was still there.
- **One address isn't covered by the 404 rule.** Opening `/404.html` directly answers with a normal 200 on GitHub Pages, so a search engine that found it could read the note. Nothing links there, so this is a small gain.
- **It isn't a feature built for later,** which is what the `yagni` rule is about. It's a few lines that keep today's note correct.
- **A comment isn't needed.** The repo's comment rule says to drop one when a check already catches the wrong edit. Taking the check out made the test "gives search engines no real address for the Page Not Found page" fail for both site paths. The name `isUnknownAddress` also says what the check is for.

**Found while deciding:**
- Deploy step — search engines are told that `www.keyboardsanddice.com` is the real address. It doesn't mention the Page Not Found page — `docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md`, "Acceptance criteria"
- My trial in a scratch copy, 2026-12-23 — without the check, `404.html` names `/404/` as its real address, and 2 of the 80 build tests fail. React reported no error when the page loaded at a different address, but the `/404/` note stayed
- Live check of two other GitHub Pages sites, 2026-12-23 — `/404.html` and `/404` answered 200 on both. A made-up address, tried on the second, answered 404 — https://jekyllrb.com/404.html, https://choosealicense.com/404.html
- Google's documentation — it doesn't use the content of pages that answer with a 404 — https://developers.google.com/crawling/docs/troubleshooting/http-status-codes
- React's documentation — the saved HTML should match the first draw, and differences in attributes may not be corrected — https://react.dev/reference/react-dom/client/hydrateRoot
- Design rule `yagni` — build only what the current requirement needs — `.claude/skills/code-design/SKILL.md:117`
- Comment rule, "No tool already stops the bug" — `.claude/skills/code-clarity/SKILL.md`, "A comment must name the bug it stops"
- Past call on the main menu — no comment, because tests catch the wrong edit. It was accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 15
- Checked with nothing relevant: `principles.md` and `context.md` (neither covers this), comments on PRs 1 to 3 (none), PR for this branch (none yet), git history (the file is new)

**Agent confidence:** 68 — that no comment is needed is well supported. Keeping the check rather than deleting it is my judgement. If the user wants the least code possible, they'd delete the check and its test, and visitors would lose nothing.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 6. Should `address` in `CanonicalLink` get a name that says it's the path with a slash at the end?

**Context:** This is about code alone. `CanonicalLink` builds the hidden note that tells search engines a page's real address. It takes the path, such as `/about`, adds a slash at the end if there isn't one, and puts `https://www.keyboardsanddice.com` in front.

**Before this change:** The component didn't exist.

**What this change does:** It adds the component. The path with its slash is called `address`, and the next line uses it to build the full address.

**Issue:** The finding is real, but small. "Address" could mean the path or the full web address, and this change uses it both ways. The tests call `/about` an address, and `findCanonicalAddresses` returns full addresses such as `https://www.keyboardsanddice.com/about/`. The name also doesn't say how the value differs from `pathname`, three lines above.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename `address` to `pathnameWithTrailingSlash` on both lines of `src/frontend/components/CanonicalLink.jsx`. I prefer this to the reviewer's `pathnameWithSlash`, because every path already starts with a slash. The word "trailing" is what tells the two apart. Leave the tests' names alone. The note search engines get stays the same.

**Why:** The repo's naming rules cover this. When a word can mean two things and the code uses it both ways, the name should say which one, even if each use can be defended by itself. They also ask for a value's form to be in its name when it could be unclear. Existing vocabulary doesn't settle it, because the existing word is the one with two meanings. The same rules say small naming fixes are welcome.

**Found while deciding:**
- Naming rule, "One concept per word, too" — make names say which meaning they use, and raise it in review whenever you see it — `.claude/skills/code-clarity/SKILL.md`, "Naming variables"
- The same skill — "Nitpicks are welcome", and each word in a name should rule out something a reader could otherwise think — `.claude/skills/code-clarity/SKILL.md`
- The two uses of the word — a path at `src/build.test.js:46`, full addresses at `src/build.test.js:105`
- Past call to give an unclear search pattern a clear name. It was accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup-2.md`, entry 37
- Checked with nothing relevant: `principles.md`, `context.md`, the deploy step, PR for this branch (none yet), git history (the file is new)

**Agent confidence:** 80 — the naming rule covers this directly. The exact name is my choice, and the user might find it long for a value used once on the next line.

**From:** clarity, Low, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 7. Should a doc link to the new copies of the cloud environment's settings, so whoever changes one side knows to change the other?

**Context:** Visitors see nothing of this. Claude's cloud sessions for this repo start on a fresh machine. A saved environment on claude.ai decides what gets installed on it. The new folder `.claude/cloud-environments/` holds a copy of that environment's settings and its setup script.

**Before this change:** The environment wasn't described anywhere in the repo. The finished step `x-01-bring-in-claude-setup.md` says it isn't set up yet.

**What this change does:** It adds the two files. One explains that they're copies kept in step by hand, and that a change to either side must be made to the other. No other file mentions them.

**Issue:** The finding is real. Someone changing the environment on claude.ai has no reason to open this folder, so they wouldn't learn that a copy needs updating. The copy would then be wrong, with nothing to show it. The two match today: I compared them. A new Node version doesn't cause the problem, because the script reads `.nvmrc`. A new system package, setting or install command would.

The line in the finished step is also now wrong.

**Call:** fix

**Kind:** engineering

**Proposed:** Make two small doc changes. Nothing about how sessions run changes.
- **In `.claude/workflow.md`, under "In a cloud session: hands-off", add one bullet:** "These sessions run in a saved environment on claude.ai. [cloud-environments/keyboards-and-dice-cloud.md](cloud-environments/keyboards-and-dice-cloud.md) is a copy of its settings, kept in step by hand, so change both together." Don't repeat the settings there.
- **In `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md:17`, correct the stale line:** "The cloud environment was set up separately, after [the static site step](x-02-static-site.md), which decided what a session has to install."

**Why:** The repo's docs rules say a change that needs a matching change somewhere else is worth writing down, because the code doesn't show it. They also say to link a doc that nothing loads automatically. `workflow.md` is the right home: the root `CLAUDE.md` already links to it, and it describes cloud sessions. One line there costs nothing in sessions that don't open it, unlike a line in `CLAUDE.md`. The second fix follows the rule that a change which makes a doc wrong also corrects it.

**Found while deciding:**
- Docs rules — "Links between files the code doesn't show" belong in docs. A doc that nothing loads needs a link. Fix a doc in the change that makes it wrong — `.claude/skills/docs-writing/SKILL.md`, "What belongs", "Where each piece goes" and "Keep it true"
- The copy itself — nothing reads it, and both sides must be changed together — `.claude/cloud-environments/keyboards-and-dice-cloud.md`
- The real environment's settings, read on 2026-12-23 — its network access, variables and setup script match the copy — no link
- Finished step — still says the cloud environment isn't set up — `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md:17`
- Past call on where the plan mentions the cloud environment — a note nobody has a reason to open doesn't do its job. Accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 15
- Past call to correct a stale line in a finished step. Also accepted without the user looking — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 27
- PR 3, merged 2026-12-23 — it changed another bullet in the same section of `workflow.md`, and this branch doesn't have that yet. Keep both when the branch meets `main` — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/3
- Checked with nothing relevant: `principles.md`, `context.md`, backlog, PR for this branch (none yet)

**Agent confidence:** 82 — the docs rules cover the link directly. The exact place is my judgement, and the user might prefer finished steps to stay as they were written.

**From:** docs, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no
