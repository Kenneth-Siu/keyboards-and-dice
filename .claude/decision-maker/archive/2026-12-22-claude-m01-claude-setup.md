# claude/m01-claude-setup · 2026-12-22

Scope: branch against origin/main

## 7. Should the "Page Not Found" page show the same menu everywhere, or add each section's own menu after it loads?

**Context:** Someone who follows a broken link sees "Whoops! There's nothing here..." with a menu above it. The main menu links to all three projects. Inside a project, a second menu below it links to that project's pages.

**Before this change:** The old server built the page for the address asked for. A missing address under `/stc`, `/twoa` or `/darkham` showed the main menu with that project highlighted, plus the project's own menu. Elsewhere, only the main menu showed.

**What this change does:** No site code changes. Step 2 plans plain files on GitHub Pages, where one `404.html` answers for every missing address. The step doesn't say what happens to the project menus.

**Issue:** The finding is real. One saved page can't match four versions. If the page's code then draws a different menu from the one in the file, React treats that as a bug. It may report an error, which also breaks step 2's "no errors in the console". The main menu has the same problem on its own, because it highlights the current project from the address. So removing the project menu isn't enough.

**Call:** fix

**Kind:** product

**Proposed:** Add a criterion to step 2: the "Page Not Found" page looks the same at every address. It shows the main menu with nothing highlighted, and no project menu. Give the reason: GitHub Pages serves one 404 page for the whole site. Say this is an accepted exception to "looks the same as before".

A visitor on a broken `/stc` link would lose the row with Card Image Gallery, Rules FAQ and Downloads. They'd still have "Space the Convergence" in the main menu, one click away from it.

The alternative is to show the plain page first and add the project menu and highlight once the code runs. That ends up looking as it does today, but the page visibly shifts, and it needs extra code only for this page.

**Why:** Step 2 already allows a difference that is listed with its reason, and this one comes from the choice of host. One version is simpler, never shifts and can't cause the mismatch. Little is lost, since the main menu reaches every project. Choosing this over keeping the project menus is my judgement; no source shows the owner deciding it.

**Found while deciding:**
- Page list — "Page Not Found" sits inside each project's section, below that project's menu — src/frontend/pages/App.js:38-75
- Main menu — highlights the current project from the address — src/frontend/components/navBars/MainNavBar.js:18-33
- Static site step — pages look the same, differences are fixed or listed with a reason, and the console shows no errors — docs/roadmap/x-m01-back-online/x-02-static-site.md:16-18
- GitHub Pages documentation — describes one custom `404.html` at the root of the published site — https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site
- React documentation — the first draw must match the saved HTML, and mismatches are bugs. Drawing something different afterwards is supported, but can feel jarring — https://react.dev/reference/react-dom/client/hydrateRoot
- The owner's decision in the changelog — the site keeps its own look, with no redesign. This leans slightly towards keeping the menus — docs/roadmap/changelog/2026-12-22-roadmap-created.md
- Checked with nothing relevant: principles, context, archive, backlog, git history, PR 1 comments

**Agent confidence:** 68 — the owner wanting broken links inside a project to keep that project's menu would change the call to adding it after loading.

**From:** design, MEDIUM, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 8. Should the temporary site already name `www.keyboardsanddice.com` as its real address, or ask search engines not to list it until the domain moves?

**Context:** Step 3 puts the site at `kenneth-siu.github.io/keyboards-and-dice/`. Step 4 then moves it to `www.keyboardsanddice.com`. Between the two, each page can carry a hidden note for search engines saying where the real copy lives. A person reading the page never sees it.

**Before this change:** There was no plan for this. The old site's pages carry no such note, and the site is offline.

**What this change does:** Step 3's criterion has every published page name `www.keyboardsanddice.com` as the real address, so the temporary one stays out of search results.

**Issue:** The finding is real. Until step 4 is done, the note points at an address that answers with an error. It only matters to search engines, and only between the two steps. The note is a strong signal, not a guarantee, so the temporary address could appear in results for a while.

**Call:** leave

**Kind:** product

**Proposed:** Change nothing. Step 3 names the final address, and that is correct as soon as step 4 is done. Step 4 already requires the temporary address to send people to the real one, which moves any stray search listing across. The other option, asking search engines not to list the site, must be removed in step 4. If someone forgets, the real site stays out of search.

**Why:**
- The domain is owned and kept, so the address named is the right one.
- The roadmap rules say to avoid adding anything a later step will remove. The "don't list" option breaks that; the current one doesn't.
- The worst outcomes are uneven. Leaving it risks a temporary address in search results for a short time. The alternative risks hiding the finished site.
- Google recommends this kind of note over a "don't list" instruction for choosing between copies of a page. That advice is about copies within one site, so it fits here only roughly.

**Found while deciding:**
- The owner, passed on by the coordinating session, 22 December 2026 — the domain is owned and kept — also recorded in docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:20
- Roadmap rules — a step should avoid adding anything a later step will replace or remove — docs/roadmap/CLAUDE.md:50
- Domain step — the temporary address must send people to the new one — docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:10
- Google Search documentation — naming the real address is a strong signal, redirects are too, and "noindex" blocks a page from Search completely — https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Live check, 22 December 2026 — `https://www.keyboardsanddice.com` still answers with a 503 error from Heroku
- Checked with nothing relevant: principles, context, archive, PR 1 comments. The GitHub Pages page I read on custom domains didn't confirm the redirect from the `github.io` address, so step 4's criterion is what makes sure of it.

**Agent confidence:** 78 — a long gap between steps 3 and 4 would change the call, because the temporary address would then be the only working one for months.

**From:** design, MEDIUM, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 9. When some of a step's criteria can only be checked after merging, when does the step get marked finished?

**Context:** An `x-` in front of a roadmap file's name means the step is finished. The owner and the agents both use it to see what's done and what comes next. This affects only the plan and the skills, not the site.

**Before this change:** There was no roadmap and there were no skills.

**What this change does:** `vibe` renames the step before it commits, and `open-pr` does so before the pull request is merged. The rules say "when a step is finished", but don't cover criteria that only become true after merging.

**Issue:** The finding is real.
- **Deploy step:** a cloud session can't check that all 17 pages work on the published site, or that a missing address answers 404, before the merge.
- **Domain step:** merging is the third of four jobs done by hand, and GitHub may take a day to finish.
- **Static site step:** it asks for the server to answer 404. A local preview can check that the 404 page is built, but the real answer comes from GitHub Pages in step 3.

With the current skills, `main` would say M1 is finished while the domain might still be broken. `vibe` would also move on to the next step.

**Call:** fix

**Kind:** engineering

**Proposed:**
- **In `docs/roadmap/CLAUDE.md`, "Marking work done", add one rule:** a step is finished only when every criterion has been checked, including by-hand jobs and anything that can only be checked on the live site. If some can only be checked after the work reaches `main`, leave `x-` off. Check them once it's published, then rename the step in a small follow-up change. The same goes for the milestone.
- **In "Writing a step", add:** mark such a criterion **After merging**, in the same style as **By hand**.
- **In step 3,** mark the criterion about all 17 pages and the 404 on the published site. Also mark the parts of the publishing criterion that only a real push shows.
- **In step 4,** mark all the criteria about addresses.
- **In step 2,** say that the build writes the 404 page, and leave checking the live 404 answer to step 3, which already asks for it.
- **In `vibe` step 3 and `open-pr` step 1,** rename the step only if the roadmap rule allows it. Otherwise leave the name alone and list the remaining checks under "Left for you". Point to the rule rather than repeating it.
- **Fix the wording that assumes a rename:** `vibe`'s description ("mark it done"), what `vibe` step 7 tells `open-pr` ("the work finishes it"), and `open-pr`'s "Roadmap step" link, which always uses `x-<step>.md`.

An unfinished deploy step then stays first in the list, so the next session sees that the live check is still owed.

**Why:** The change's own rules already say this is what `x-` means. The docs reviewer is told nothing gets `x-` unless its work is finished, and treats a wrong status as High. So the skills contradict the intent. One rule in the roadmap file, with the skills pointing to it, follows "say each thing once". A follow-up rename is the smallest fix, and needs no new status or tool.

**Found while deciding:**
- Roadmap rules — a step gets `x-` when it is finished, and names are how progress is read — docs/roadmap/CLAUDE.md:13-19
- Docs reviewer — nothing has `x-` unless its work is finished, and a wrong status is High — .claude/agents/docs-reviewer.md:72-94
- `vibe` — renames the step before committing, and stops if an earlier step it needs isn't finished — .claude/skills/vibe/SKILL.md:29 and :42-47
- `open-pr` — marks the step done before pushing, and links to the `x-` name — .claude/skills/open-pr/SKILL.md:50 and :110
- Deploy step — criteria about the published site — docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md:11
- Domain step — merging is job 3 of 4, and the last can take a day — docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:12-16
- Docs-writing skill — give each rule one home and link to it — .claude/skills/docs-writing/SKILL.md
- Checked with nothing relevant: principles, context, archive, changelog, PR 1 comments

**Agent confidence:** 83 — the owner might prefer to avoid a second small pull request, and accept the early mark with the live checks listed for them.

**From:** design, MEDIUM, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 13. Should the Cockatrice file get a fixed address, and does "every address keeps working" cover the old address the build tool made up?

**Context:** `/stc/downloads` tells visitors to right-click a link and save a file. They then load it into Cockatrice, a program for playing card games online. The address of `/stc/downloads` doesn't change, but the file's own address does.

**Before this change:** `Downloads.js` imports the file, so the build adds a code to its name that comes from the contents. A build of today's code gives `/static/media/spaceTheConvergence.1cd53119.xml`. Editing the file gives it a new address. This change doesn't touch that code.

**What this change does:** The new root `CLAUDE.md` promises that every address keeps working, and names downloads. Step 2 only asks that the file "still loads". The new build tool will probably use a different folder and code, so the address will change. M2's links step may change the file, and so its address, again.

**Issue:** The finding is real: the rule promises something the plan doesn't deliver. It matters to anyone who shared the file's direct link. People who go through `/stc/downloads` are unaffected.

**Call:** fix

**Kind:** product

**Proposed:**
- **In step 2,** add a criterion: the Cockatrice file has a fixed address that stays the same when its contents change, such as `/spaceTheConvergence.xml`. The link on `/stc/downloads` points to it, and works from either path the site is served from.
- **In the root `CLAUDE.md` rule,** say that it covers page addresses and files with a fixed address. It doesn't cover addresses the build makes up for images, styles and scripts, which have a code in them.
- **Don't keep the old coded address.** Say so in step 2, with the reason: it changed whenever the file was edited, so it was never a lasting link.

Anyone sharing the direct link from then on has one that keeps working, and M2 can edit the file safely.

**Why:** The rule names downloads, and this is the only download this repo serves itself, so a fixed address is what the rule intends. It costs very little: Vite, which the first-choice tool uses, copies files in `public/` without renaming them. Keeping the old address would mean a second copy that goes out of date, to rescue links that already broke with each edit. Leaving the old address out is my judgement, not something the owner has said.

**Found while deciding:**
- Root rules — every address keeps working, because other sites link to the pages and downloads — CLAUDE.md:26
- Downloads page — imports the file and links to the address the build gives it — src/frontend/pages/stc/downloads/Downloads.js:3 and :27
- A build of today's code — the file came out as `static/media/spaceTheConvergence.1cd53119.xml`
- Git history — the file was edited repeatedly in April and May 2022, last on 15 May 2022, and each edit would have changed the address — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/8157d1e
- Vite documentation — imported files get coded names, and files in the public folder keep theirs — https://vite.dev/guide/assets
- Links step — asks for the file to load in current Cockatrice, which may mean editing it — docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md:9
- Live check, 22 December 2026 — the old coded address answers 503, like the rest of the old site
- Checked with nothing relevant: principles, context, archive, changelog, PR 1 comments

**Agent confidence:** 78 — knowing that people share the old direct link would change the last part. Then step 2 should also serve a copy at the old address.

**From:** design, MEDIUM, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 14. Should the check for secrets and private details run before every push of the decision-maker's memory, or should a review leave the push to the skill that called it?

**Context:** No visitor to the site sees any of this. When Claude reviews a change, it saves each unclear finding and the proposed decision in `.claude/decision-maker/archive/`. In a cloud session it then pushes that file to GitHub. The repo is public, so a pushed file can't be taken back. `open-pr` step 2 is the one place that searches unpushed commits for keys, then reads them for private details.

**Before this change:** None of this existed. The diff adds the review skill, the memory and `open-pr`.

**What this change does:** "Committing the memory" in the memory's README tells whoever changes a memory file to commit it alone, "Then push". `TUNING.md` step 7 says the same. `review-changes` follows the README when it archives calls, and again when it records the user's answers. None of these mention the check.

**Issue:** The problem is real in these cases:
- **`/vibe`:** the review runs in step 4, and `open-pr`'s check runs in step 7. The archive is pushed in between, unchecked, with any earlier unpushed commits. The work itself is still uncommitted then, so it isn't pushed early.
- **A review run alone in a cloud session, or a tuning run:** nothing checks the push at all.
- **`open-pr`:** step 2 has already run when the review writes the archive. The archive is new text, and it's pushed before step 7 checks again.

The finding's other claim about `open-pr` is overstated. Step 2 says to end the run if a secret can't be taken out, so the review wouldn't normally run after that.

The archive is a likely place for a private detail to slip in, because it holds evidence gathered from PRs, history and the user's remarks.

**Call:** fix

**Kind:** engineering

**Proposed:** Require the check before every memory push, and say so once, in "Committing the memory" in `.claude/decision-maker/README.md`. Replace its last sentence with something like: "Then follow the git workflow in the root `CLAUDE.md`. Before any push, run the check in step 2 of the `open-pr` skill (`.claude/skills/open-pr/SKILL.md`) on every unpushed commit. If it finds something you can't take out, don't push, and say so in the report."

Also:
- In `TUNING.md` step 7, replace "Then push, following the git workflow in the root `CLAUDE.md`" with a pointer to "Committing the memory", so both follow one rule.
- Say that only step 2's check is borrowed. The rest of `open-pr` is for cloud sessions and shouldn't run.
- Say that when a memory commit has to be corrected, only the memory files go into the new commit. In `/vibe` the uncommitted work is in the same working tree, and a plain `--amend` would include anything already staged.

`review-changes`, `vibe` and `open-pr` then need no change. `open-pr` still checks again before its final push.

**Why:** The root `CLAUDE.md` says nothing private may be pushed, because it can't be taken back. So the check has to come before each push. The README is the shared instruction for every memory commit, so one edit there covers reviews, recorded answers and tuning. Leaving the push to the calling skill needs a rule for each caller. It also misses tuning and reviews run alone, and could leave commits unpushed when a cloud session ends. The cost is running a short search more often.

**Found while deciding:**
- Root rules, 22 December 2026 — nothing pushed can be taken back, and cloud sessions commit and push their branch — `CLAUDE.md:13`, `CLAUDE.md:53`
- Memory README — commit alone, then push, with no check — `.claude/decision-maker/README.md:19-21`
- Tuning step 7 — repeats the commit and push — `.claude/decision-maker/TUNING.md:68`
- Review skill — commits after archiving and after recording answers, both through the README — `.claude/skills/review-changes/SKILL.md:235`, `:395`
- `vibe` — reviews before anything is committed, and hands over to `open-pr` later — `.claude/skills/vibe/SKILL.md:54-58`, `:75`
- `open-pr` — the check, and the rule to end the run if a secret can't be removed — `.claude/skills/open-pr/SKILL.md:53-71`
- Roadmap step — nothing in the setup may say anything about the owner or their other projects — `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md`
- Checked with nothing relevant: PR 1's description and comments (https://github.com/Kenneth-Siu/keyboards-and-dice/pull/1), git history, `principles.md`, `context.md`, the archive (all empty)

**Agent confidence:** 85 — the need for a check follows from a written rule. Which of the two fixes to use is my judgement. A wish to have only one push per run would change the call.

**From:** design, correctness and docs, MEDIUM, confidence 55-80

**User's call:** auto-accepted

**Learned:** no

## 15. Where should the plan say when the cloud environment gets set up, now that the finished step points at a step that doesn't mention it?

**Context:** This is about the plan, not the site. A Claude Code cloud session starts on a fresh machine, and its environment setup installs what the repo needs. The finished step `x-01-bring-in-claude-setup.md` says there's no cloud environment file yet, and that it waits for the static site step (`02-static-site.md`), which decides what a session has to install.

**Before this change:** There was no roadmap and no Claude setup.

**What this change does:** It adds both steps. Only the finished one mentions the cloud environment.

**Issue:** Whoever builds step 02 reads step 02. Nothing there, or in the backlog, says the setup comes next or whose job it is. The note is in a finished step, which nobody has a reason to reopen.

**Call:** fix

**Kind:** engineering

**Proposed:** Make two small wording changes, and add no criterion and no backlog item.
- In `02-static-site.md`, under "Additional information", add: "**The cloud environment is set up straight after this step,** as a separate job, because this step decides what a session has to install. It isn't part of this step's work. The pull request lists what a fresh machine needs: the Node version, the install command and anything the checks download."
- In `x-01-bring-in-claude-setup.md:17`, say: "The cloud environment isn't set up yet. That's done separately, straight after [the static site step](x-02-static-site.md), which decides what a session has to install."

**Why:** The coordinating session does this job after step 02. A criterion in step 02 would tell its builder to do someone else's work, and the step couldn't be marked finished until that was done. A backlog item would put it in a list for work with no planned time, but this has one. A note in step 02 is seen at the right moment, and the finished step's link already leads there.

**Found while deciding:**
- Coordinating session's facts in the prompt, 22 December 2026 — it sets up the cloud environment itself, after the static site step — no link
- Finished step — says the environment file waits for step 02 — docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md:17
- Step 02 and the backlog — neither mentions the cloud environment. A search of `docs/`, `.claude/` and `CLAUDE.md` found the phrase only in the finished step — docs/roadmap/x-m01-back-online/x-02-static-site.md, docs/roadmap/backlog.md
- Roadmap rules — acceptance criteria must be true once the step is done, and helpful context goes under "Additional information" — docs/roadmap/CLAUDE.md, "Writing a step"
- Checked with nothing relevant: principles, context, archive (all empty), PR 1 (placeholder description, no comments)

**Agent confidence:** 80 — who does the job is settled, but the exact place for the note is my judgement. If the owner wants step 02's builder to do the setup, it should be a criterion instead.

**From:** design, MEDIUM, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 20. Should the crash on a bad number of players go in the backlog as a bug, or be fixed as part of the static site step?

**Context:** `/darkham/print-and-play-scenario` shows the cards to print for the Darkham Horror campaign. Adding `?players=2` to the address changes how many copies of some supply cards it shows. The campaign is for one to four players.

**Before this change:** The bug is already there, from August 2021. The page uses whatever is in the address as a number, without checking it. The page is built on the server first, so the error happens there and the visitor gets an error instead of the page.

**What this change does:** Nothing to the page. It adds a backlog that is meant to list known bugs, and a step 02 criterion covering only `?players=2` and no number.

**Issue:** The bug is real. I ran the page's array calculation with several values, but didn't load the page itself:
- `abc`, `-1`, `1.5` and `2.5` throw "Invalid array length", and so does a very large number.
- `0` doesn't crash, but leaves out the food, bandages, laudanum and medicinal herbs.
- `5` prints enough for five, though the campaign stops at four.

Few people will hit it. The site's only link to the page has no number, so someone has to type or share a bad address.

**Call:** fix

**Kind:** product

**Proposed:** Record it in `backlog.md`, and don't change step 02 or any site code. Add a "Bugs" heading with: "**A bad number of players breaks the Darkham Horror scenario print page.** `?players=abc`, `-1` or `1.5` shows an error instead of the cards, and `0` leaves some supply cards out. Anything but a whole number from one to four should count as four, as no number does today. It's in `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.js`."

**Why:** The repo's rules already give this a home: the backlog lists known bugs, and the test-writing skill sends bugs older than the branch there. Step 02 promises that each page works the same as before, so a behaviour fix doesn't fit it well, and that step is already large. This change must not touch site code, so the bug can't be fixed here. Four is the page's own fallback and the most the campaign supports.

**Found while deciding:**
- The page — reads the number with a fallback of four, then uses it unchecked to make arrays — src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.js:7, :161, :172
- Git history — those lines date from 13 August 2021 — commit 3f35d25
- Server code — builds the page with the full address and doesn't catch errors — src/backend/renderingRoutes.js
- Darkham Horror page — says the campaign is for one to four players — src/frontend/pages/darkham/Darkham.js:48-49
- Downloads page — the only link to the print page, with no number — src/frontend/pages/darkham/downloads/Downloads.js:81
- Backlog — says it holds known bugs, with where each one is — docs/roadmap/backlog.md:3
- Test-writing skill — uses `?players=abc` as its example of bad input, and says to add older bugs to the backlog — .claude/skills/test-writing/SKILL.md:42 and the paragraphs after it
- Step 02 — each page must work the same as before — docs/roadmap/x-m01-back-online/x-02-static-site.md:15, :17
- Checked with nothing relevant: principles, context, archive (all empty), PR 1

**Agent confidence:** 88 — the rules name the backlog for this. Counting bad values as four is the reviewer's suggestion and my judgement, not something the owner said.

**From:** test and correctness, MEDIUM, confidence 80-90

**User's call:** auto-accepted

**Learned:** no

## 21. Should the home page still say the owner is looking for work when the site goes back online?

**Context:** The last section of the home page introduces the owner and says "By day, I work in tech — I'm currently looking for work as an Engineering Manager...". The site is offline, so nobody can read it there today.

**Before this change:** The sentence has been in the code since 12 June 2025. There was no plan to publish the site again.

**What this change does:** It plans to publish the site in step 03, with every page looking the same as before. The bio waits as its own milestone with no date, and its backlog notes quote this sentence without asking whether it's still true.

**Issue:** If the sentence is out of date, the first deploy makes it public again until the bio is rewritten. The owner has said the new bio can wait, but nothing shows they were asked about this one sentence.

**Call:** fix

**Kind:** product

**Proposed:** Ask the owner now: "Is 'I'm currently looking for work as an Engineering Manager' still true?" Then:
- **Still true:** leave the sentence and add nothing to step 03.
- **Not true:** add a criterion to step 03 that the sentence ends at "By day, I work in tech." before the first deploy. The rest of the bio still waits.
- **No answer yet:** add this open question to `x-03-deploy-to-github-pages.md`: "**Is the home page's "I'm currently looking for work as an Engineering Manager" still true?** Only the owner knows. Recommended: ask before the first deploy, and leave the sentence as it is unless they say it's out of date. If it is, cut that part and leave the rest for the bio milestone."

**Why:** Only the owner can answer, and it's a yes or no that doesn't need the new bio. The question affects the deploy step, and the roadmap rules put a question in the step it affects. The recommendation should be to leave the words alone, because `/vibe simple` takes the recommended answer without asking. Recommending removal could let an agent edit the owner's description of themselves without their say.

**Found while deciding:**
- Home page — the sentence, last changed 12 June 2025 — src/frontend/pages/home/Home.js:139, commit 4fcb07b
- Owner's answer, passed on in the prompt, 22 December 2026 — they don't yet know what the bio should say, so it waits as its own milestone — no link
- Backlog — quotes the sentence as a note for the bio work — docs/roadmap/backlog.md:7-8
- Roadmap changelog — the bio is separate so it doesn't hold up the other milestones — docs/roadmap/changelog/2026-12-22-roadmap-created.md
- Roadmap rules — an open question goes in the step it affects — docs/roadmap/CLAUDE.md:26
- Vibe skill — simple mode takes the recommended answer to open questions — .claude/skills/vibe/SKILL.md:39
- Checked with nothing relevant: principles, context, archive (all empty), PR 1

**Agent confidence:** 65 — asking is cheap and the answer isn't written anywhere. The owner may feel that "the bio waits" already covers this sentence, which would make the call `leave`.

**From:** design, LOW, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 22. Should the deploy step's workflow also run the checks on pull requests, or should that stay with the backlog's automatic updates idea?

**Context:** Visitors see no difference. Work done in cloud sessions reaches `main` through a pull request that the owner merges, often while away from their computer. Once step 03 is done, merging publishes the site.

**Before this change:** The repo had no workflows and no plan for any.

**What this change does:** Step 03 plans a workflow that runs the checks on a push to `main`, then publishes. The skills have the agent run the checks before it opens a pull request and report the results. The backlog says automatic package updates need checks on pull requests, but no step adds them.

**Issue:** Before merging, the owner has only the agent's word that the checks passed. The risk is small: if a check fails after the merge, nothing is published and the old site stays up. But `main` is then broken until someone fixes it.

**Call:** fix

**Kind:** engineering

**Proposed:**
- Add a criterion to `x-03-deploy-to-github-pages.md`: "A pull request into `main` runs the same checks and builds the site, but publishes nothing. The result shows on the pull request, and these runs don't hold up a deploy."
- In the backlog's "Automatic updates for packages", change the last sentence to say it needs the static site step and the deploy step first, because the deploy step adds checks on pull requests.
- Don't make the checks a required rule for merging. Nobody has asked for that.

**Why:** The need exists already: cloud sessions open pull requests today, and the owner decides whether to merge them. Step 03 is writing a workflow with these same checks, so running them on pull requests is a small addition, and it's free for a public repo. It also removes something the backlog idea is waiting for. Leaving it would be reasonable too, since the backlog records the need and a failed check never reaches the live site.

**Found while deciding:**
- Deploy step — checks run on a push to `main`, and a failure publishes nothing — docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md:7
- Backlog — automatic updates need checks that run on pull requests — docs/roadmap/backlog.md:18
- How the user works — cloud work happens while they're away and ends as a pull request — .claude/workflow.md, "In a cloud session: hands-off"
- Open-pr skill — the agent runs the checks and writes the results in the description — .claude/skills/open-pr/SKILL.md:97-112
- Code-design skill, `yagni` — build only what a current requirement needs. Cloud pull requests are a current one — .claude/skills/code-design/SKILL.md
- GitHub's documentation — its standard runners are free for public repos — https://docs.github.com/en/billing/concepts/product-billing/github-actions
- GitHub, 22 December 2026 — `main` has no branch protection, so nothing requires checks today — https://github.com/Kenneth-Siu/keyboards-and-dice
- Checked with nothing relevant: principles, context, archive (all empty), PR 1

**Agent confidence:** 62 — this is mostly my judgement that a small addition is worth it. If the owner is happy with the agent's report, the call is `leave`.

**From:** design, LOW, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 23. What should `/vibe simple` write in "User's call" for review calls it carried out without asking the user?

**Context:** No visitor to the site sees this. Each archived decision has a "User's call" field. Tuning reads it to learn how the user decides, and skips `pending`, `auto-accepted` and `not reviewed`. In simple mode, Claude carries out every unclear call the way the decision-maker proposed, and the user can overrule any of them later.

**Before this change:** None of this existed. The diff adds the skill and the archive.

**What this change does:** Step 5 says to carry out each call "as `review-changes` does for calls the user agreed with". It doesn't say what to record. The README describes `auto-accepted` only for calls `review-changes` accepted itself.

**Issue:** The gap is real, though "agreed" isn't certain to be written. `review-changes` records answers in one section and acts on them in another, and step 5 points only at acting. So an agent might write `agreed`, or leave the entry `pending`. Both are wrong:
- `agreed` would teach the decision-maker that its own guesses were the user's choices.
- `pending` hides that the call was already carried out. If the user overrules it later, tuning wouldn't know it went in without asking.

**Call:** fix

**Kind:** engineering

**Proposed:** Use `auto-accepted`:
- **`vibe` step 5:** add "Set each one's `User's call` in the archive to `auto-accepted`, never `agreed`, since the user hasn't seen it. Commit that as the memory's README says." This covers `fix`, `leave` and `drop` calls alike. Findings with no proposal have no entry to mark.
- **README, "Archive files":** widen the meaning to "`auto-accepted` when the call was accepted without waiting for the user, by `review-changes` or by `/vibe simple`".
- **`review-changes` "Record the user's calls" (line 384):** the exception there covers only "a call Section 4 accepted". Change it to any `auto-accepted` call. `/vibe simple` shows its calls as findings too, so without this a disagreement might not be recorded.

An overruled call then becomes `changed (was auto-accepted)` or `rejected (was auto-accepted)`, as the README already says.

**Why:** The label already means "went in without asking", which is exactly what simple mode does. Tuning skips it until the user overrules it, then gives it extra weight. `not reviewed` doesn't fit, because it means the user saw the report and left the default.

**Found while deciding:**
- Memory README — what each label means, and the "was auto-accepted" form — `.claude/decision-maker/README.md:45-46`
- Tuning — skips `auto-accepted`, and gives extra weight to ones overruled later — `.claude/decision-maker/TUNING.md`, steps 1 and 2
- `vibe` — carries out calls without waiting, shows them as findings, and says the user can overrule them — `.claude/skills/vibe/SKILL.md:65`, `:88-93`
- Review skill — answers on findings aren't archived, except for calls Section 4 accepted — `.claude/skills/review-changes/SKILL.md:384`
- Decision-maker — treats `agreed` as the strongest evidence, and `auto-accepted` only as an earlier proposal — `.claude/agents/decision-maker.md:26`
- Checked with nothing relevant: PR 1, the roadmap, git history, `principles.md`, `context.md`, the archive

**Agent confidence:** 90 — the label's written purpose covers this case, and only its wording is too narrow. A wish to keep simple mode's calls separate from `review-changes`' own would change the call.

**From:** correctness, LOW, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 24. Which of the repeated rules should be cut down to one copy and a link?

**Context:** This is about the instructions Claude reads, not the site. The repo's rule for docs is "Say each thing once", because copies drift apart and a reader can't tell which is right.

**Before this change:** These docs didn't exist. The diff adds them all.

**What this change does:** It adds three sets of repeated text:
- **Reaching GitHub from a cloud session:** `review-changes`, `open-pr` and `decision-maker.md` each explain that GraphQL is blocked, that `gh pr` fails, and to use `gh api`.
- **"This repo is public":** the memory README restates the root rule in its own words.
- **The roadmap:** the README and backlog share some content with the roadmap `CLAUDE.md`.

**Issue:** The three aren't equally bad:
- **The memory README has already drifted.** It bans the names of the owner's other projects outright. The root rule allows the two image sites, and what the site already says about the owner. An agent following the README would leave out useful evidence about the image repos.
- **The GitHub explanation is the same fact three times.** If the proxy changes, all three need editing. The commands beside it differ in each file and aren't copies.
- **The roadmap overlap is mostly fine.** The README's lines about `x-` names and planned milestones help a person read the list. Only the backlog's "When one is planned into a step or fixed, remove it" is a rule repeated from `CLAUDE.md`.

**Call:** fix

**Kind:** engineering

**Proposed:** Make three small edits, and leave the rest:
1. **Memory README, "This repo is public":** keep the heading, because `review-changes` and `decision-maker.md` point to it by name. Cut the text to: "The root `CLAUDE.md`'s 'This repo is public' applies to every file here, archive entries included. When a call's evidence or reason includes something it rules out, write the general point without it."
2. **GitHub access:** put the fact once in the root `CLAUDE.md`, in the cloud session bullet under "Git": GitHub requests go through a proxy that blocks GraphQL, so `gh pr` commands fail, and to use `gh api` instead. Remove that explanation from the three files. Keep each file's own `gh api` commands, and `review-changes`' and the decision-maker's check for a cloud session.
3. **Backlog:** remove its last intro sentence, "When one is planned into a step or fixed, remove it." Keep how to write a bullet, which isn't repeated elsewhere.

Leave `docs/roadmap/README.md` as it is.

**Why:** The docs rule gives each fact one home, and the root `CLAUDE.md` is the home for rules anyone could break. Claude Code loads that file in every session, so work outside these skills gains from the GitHub line too. The docs rules also give the roadmap README to people and the folder's `CLAUDE.md` to agents, so a short explanation of the names in the README is doing its job.

**Found while deciding:**
- Docs rules — one home for each fact, what goes in the root file, and how a README and `CLAUDE.md` split the work — `.claude/skills/docs-writing/SKILL.md:48`, `:57`, and "Where each piece goes"
- Root rule with its exceptions — `CLAUDE.md:13`
- Memory README's stricter version — `.claude/decision-maker/README.md:5-7`
- The three GitHub explanations — `.claude/skills/review-changes/SKILL.md:29`, `.claude/skills/open-pr/SKILL.md:24`, `.claude/agents/decision-maker.md:44`
- References to the memory README's heading — `.claude/skills/review-changes/SKILL.md:234`, `.claude/agents/decision-maker.md:120`
- Roadmap overlap — `docs/roadmap/README.md:3-5`, the intro of `docs/roadmap/backlog.md`, `docs/roadmap/CLAUDE.md:21`
- Checked with nothing relevant: PR 1, git history, `principles.md`, `context.md`, the archive

**Agent confidence:** 78 — the "say each thing once" rule covers this directly, and the README edit is close to certain. Moving the GitHub line is less sure: it adds a line to every session, and it relies on the decision-maker agent also loading the root file, which I didn't test. If it doesn't, keep the sentence in `decision-maker.md`.

**From:** design and docs, LOW, confidence 60-80

**User's call:** auto-accepted

**Learned:** no

## 25. In a local session, which changes should Claude commit without asking, and which should it leave uncommitted?

**Context:** This doesn't affect the site. `.claude/workflow.md` tells whoever adds or changes a skill how the user works. On their own computer, the user works alongside Claude, straight on `main`.

**Before this change:** The file didn't exist. The diff adds it.

**What this change does:** One bullet says Claude commits to `main` without asking. Another says skills for this mode "leave their changes for the user to read".

**Issue:** The two can both be true, but the file doesn't say how. The root `CLAUDE.md` says to commit "when a piece of work is done". `review-changes` leaves its fixes uncommitted so the user can read them as one diff, yet it commits its memory files straight away. So "leave their changes" is too broad as written, and someone writing a new skill would have to guess.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the first bullet. Change the last one to something like: "So skills for this mode should help a person who is present. `review-changes` leaves its fixes uncommitted, so the user can read them as one diff, and commits only the decision-maker's memory. Don't start a review the user didn't ask for." Change nothing about how the skills behave.

**Why:** The skill already makes this distinction and gives its reason, so only the summary is loose. Naming the one skill it applies to removes the clash without inventing a new rule. I didn't add when the review's fixes do get committed, because no file says so beyond "when a piece of work is done".

**Found while deciding:**
- The two bullets — `.claude/workflow.md:8`, `:10`
- Root git rule — commit to `main` when a piece of work is done, without asking — `CLAUDE.md:52`
- Review skill — "Don't commit, so the user can read the fixes as one diff" — `.claude/skills/review-changes/SKILL.md:255`
- Review skill — memory files are committed on their own — `.claude/skills/review-changes/SKILL.md:235`
- Searched `learn`, `write-plan`, `test-writing`, `code-clarity` and `code-design` — none says to commit or to leave changes uncommitted, so `review-changes` is the only skill with this rule
- Checked with nothing relevant: PR 1, the roadmap, git history, `principles.md`, `context.md`, the archive

**Agent confidence:** 88 — the skill states the exception and its reason directly. The call would change if the user meant every local skill to leave its work uncommitted.

**From:** docs, MEDIUM, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 26. Should the test guidance say what to do when the logic to test sits inside a page component?

**Context:** The Space the Convergence gallery and rankings pages let a visitor filter cards by colour and rarity. The Darkham Horror scenario print page picks which card images to print, and how many copies for the number of players. The `test-writing` skill tells agents how to test logic like this.

**Before this change:** There was no test guidance. The site code was the same as now.

**What this change does:** It adds the skill. Step 2c says most cases belong in unit tests of plain functions, "such as the ones that filter cards or pick a group's images". It changes no site code.

**Issue:** The examples read as if those functions can be tested today. They can't:
- The filters are functions inside the `CardImageGallery` and `Rankings` components, and they read React state directly.
- `getCardImages` and `getDungeonSuppliesImages` aren't exported, and they return page elements rather than a list of images.

An agent changing a filter could test every branch by rendering the page, which 2c advises against. Or it could skip the test, thinking `no-split-for-tests` forbids moving the logic.

**Call:** fix

**Kind:** engineering

**Proposed:** Add this to the end of the "Unit" bullet in step 2c: "When a change touches logic that sits inside a page component, as the card filters do today, move that logic into an exported plain function and test it there. The `no-split-for-tests` rule in [code-design](../code-design/SKILL.md) allows this, because the function does real work." Change nothing in the site. The code moves only when a later change touches it.

**Why:** The skill's examples describe code that doesn't exist in that form, and the docs rules say a doc's claims must be true. `code-design` already allows this move and uses filtering cards as its example, so the new sentence only points at a rule already written. "When a change touches" also stops an agent restructuring pages nobody asked it to change.

**Found while deciding:**
- Rankings page — the filters are inside the component and read its state; the gallery has an identical copy — `src/frontend/pages/stc/rankings/Rankings.js:45`, `src/frontend/pages/stc/cardImageGallery/CardImageGallery.js:44`
- Scenario print page — both image pickers are private to the file and return elements — `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.js`, end of file
- `code-design`, `no-split-for-tests` — moving logic out of a component is fine when the function does real work, "such as filtering cards" — `.claude/skills/code-design/SKILL.md`
- Backlog, "Share one copy of the card filters" — this logic is already expected to move out of the two pages — `docs/roadmap/backlog.md`
- Checked with nothing relevant: PR 1's description and comments, principles, context and archive (all empty)

**Agent confidence:** 80 — An owner who wants the skill as short as possible might leave it, since `code-design` already implies the answer.

**From:** test, MEDIUM, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 27. Should the docs reviewer's file keep a sentence about the history of the setup?

**Context:** `.claude/agents/docs-reviewer.md` tells a review agent what to look for in docs. Visitors to the site never see it, but the repo is public, so anyone can read it.

**Before this change:** The file didn't exist.

**What this change does:** It adds the file. "Names that don't exist" gave the setup's history as the reason to watch for tools this site doesn't have.

**Issue:** The sentence is history, which the repo's docs rules say to cut. The reviewer can do the check without it.

**Call:** fix

**Kind:** engineering

**Proposed:** Replace the sentence with "Watch for tools, commands and folders this site doesn't have." Keep the rest of the paragraph.

**Why:** The docs rules put history in `git log`, and the root `CLAUDE.md` asks for care about what a public repo says.

**Found while deciding:**
- Docs rules, "What to cut" — history belongs in `git log` — `.claude/skills/docs-writing/SKILL.md`
- Checked with nothing relevant: PR 1's description and comments, principles, context and archive (all empty)

**Agent confidence:** 93 — a written rule covers it.

**From:** docs, MEDIUM, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 28. Should the skills stop mentioning a formatter and a lint rule while the site has neither?

**Context:** `open-pr` tells an agent how to open a pull request, including running the checks. `code-clarity` tells it how to write readable code. Neither affects a visitor.

**Before this change:** Neither skill existed, and the site had no formatter or linter.

**What this change does:** It adds both skills. `open-pr` step 5 says to commit "any changes a formatter made". `code-clarity` gives code twisted "to satisfy a lint rule" as a common reason for needless comments. The root `CLAUDE.md` says there's no formatter or linter.

**Issue:** Both mention kinds of tool the repo doesn't have, with no link to the step that adds them. The harm is small: neither gives a command to run, so nothing fails. But they don't meet the step's own rule.

**Call:** fix

**Kind:** engineering

**Proposed:** Reword both so they're true now and after the static site step, with nothing to update later:
- `.claude/skills/open-pr/SKILL.md` step 5: "Commit the fixes, and anything else the checks changed."
- `.claude/skills/code-clarity/SKILL.md`, "Simplify": "This is usually self-inflicted: you contorted the code, then reached for a comment to excuse it."

**Why:** The step's acceptance criteria say anything the setup names must exist or link to the step that adds it. Rewording beats linking, because a link would need removing once the static site step is done. It also beats deleting the `open-pr` mention, because once a formatter exists its changes do need committing.

**Found while deciding:**
- Roadmap step 01, acceptance criteria — anything the setup names either exists here or links to the step that adds it — `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md:8`
- Root `CLAUDE.md`, "Checks" — there's no formatter or linter yet — `CLAUDE.md:32`
- Static site step — it adds commands to format and lint, and updates only the places in the setup that name Razzle or that step, so these two lines could be missed — `docs/roadmap/x-m01-back-online/x-02-static-site.md`
- Search of `.claude/` for format and lint — found no other mention of a formatter or linter as a tool — `.claude/skills/open-pr/SKILL.md:103`, `.claude/skills/code-clarity/SKILL.md:111`
- Checked with nothing relevant: PR 1's description and comments, principles, context and archive (all empty)

**Agent confidence:** 80 — The criterion covers named tools, and these are general mentions, so the owner might see them as harmless. That is more likely for the `code-clarity` one.

**From:** docs, MEDIUM, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 29. Should the build command point at Razzle's own script, so it also works on Windows?

**Context:** Until the static site step replaces them, three commands under "Checks" in the root `CLAUDE.md` are how anyone tests and builds the site. They're for cloud sessions, which run Linux, and for local sessions on the owner's computer.

**Before this change:** There was no `CLAUDE.md`. `package.json` had a `build` script, which needs Node 14.

**What this change does:** It documents `npx -y -p node@14 node node_modules/.bin/razzle build --noninteractive`.

**Issue:** On Linux and macOS, `.bin/razzle` is a link to a JavaScript file, so Node can run it. On Windows, npm writes a small shell script there instead, and Node would stop with a syntax error. The same command would then work in the cloud and fail on a Windows computer. The repo doesn't say which systems people use.

**Call:** fix

**Kind:** engineering

**Proposed:** Change the third command to `npx -y -p node@14 node node_modules/razzle/bin/razzle.js build --noninteractive`. It runs the same file on Linux and also avoids the Windows problem. Leave `CI=true npm test` alone: it works in Git Bash on Windows, though not in PowerShell or Command Prompt, and the static site step replaces it soon.

**Why:** The new command costs nothing and runs the same script. These commands matter most in the next step, which needs the old site built for its "before" screenshots. The repo's guidance covers local sessions as well as cloud ones, so its commands should work in both.

**Found while deciding:**
- The installed copy of Razzle — `.bin/razzle` is a link to `../razzle/bin/razzle.js`; under Node 14 on Linux, both paths ran and reported version 4.0.3. I ran only the version command, not a full build, and couldn't test on Windows — `node_modules/razzle/bin/razzle.js`
- npm's behaviour on Windows — it writes a shell script and a `.cmd` file rather than a link. This is from general knowledge; I didn't look it up in npm's docs
- `workflow.md` — the user also works in local sessions on their own computer, and runs "Checks" before each push — `.claude/workflow.md`
- Static site step — the old site's build is needed for the screenshots before Razzle is removed — `docs/roadmap/x-m01-back-online/x-02-static-site.md`
- Checked with nothing relevant: PR 1's description and comments, principles, context and archive (all empty)

**Agent confidence:** 85 — The new path is confirmed to run on Linux. If the owner never builds on Windows, the change is unneeded but harmless.

**From:** correctness, MEDIUM, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 30. When the review widget can't read its data, should it also record the cause in the browser console?

**Context:** Visitors to the site see nothing of this. The review widget is an inline page Claude shows the owner after a code review, with a tick, a cross and a notes box on each finding. The agent puts the findings into the widget as JSON, and `readReviewData` parses it.

**Before this change:** The widget didn't exist in this repo. The whole file is new.

**What this change does:** If parsing fails, `readReviewData` returns null. The widget then shows "The review couldn't be shown. Ask the agent for it in markdown." The parse error is discarded.

**Issue:** The screen message gives a way to carry on, but nothing says what went wrong. An unreplaced placeholder, a bad escape and cut-off JSON all look the same. Those are the likely mistakes, because the agent writes the JSON by hand under strict escaping rules. The browser's own error tells them apart. In Node 22 (the same JavaScript engine as Chrome), an unreplaced placeholder gives `Unexpected token 'R', "REVIEW_JSON_HERE" is not valid JSON`. A bad escape gives `Bad escaped character in JSON at position 8`.

**Call:** fix

**Kind:** engineering

**Proposed:** In `readReviewData`, change `catch {` to `catch (error) {`, and log before `return null`: `console.error("The review widget couldn't parse the JSON in #review-data:", error);`. Keep the screen message as it is. The owner sees the same thing, and anyone who opens the console can see the cause. Leave the `catch` in `isWebLink` alone: a bad address there is an expected "no", not a failure.

**Why:** The `code-clarity` skill says error messages should name what failed and include what tells causes apart. This failure records nothing. The short message is enough to carry on, so it stays. The log is one line and changes no behaviour. Its limit is that the agent can't read the console, so someone has to open it and pass the error on.

**Found while deciding:**
- The widget — the error is discarded in the `catch`, and the fallback message is in the last lines — `.claude/skills/review-changes/review-widget.html:145-153` and `:475-476`
- The `code-clarity` skill, "Error and log messages" — name what failed and include the values that tell causes apart — `.claude/skills/code-clarity/SKILL.md`
- The `review-changes` skill, Section 6 — the agent replaces `REVIEW_JSON_HERE` by hand and must escape `&` and `<` in order, so mistakes are plausible — `.claude/skills/review-changes/SKILL.md`
- A test in Node 22, 2026-12-22 — four kinds of broken JSON each gave a different error message
- Checked with nothing relevant: the decision-maker's memory (empty), the roadmap step, the commit messages, PR 1's description and comments

**Agent confidence:** 75 — no past call covers this. It would change if the owner thinks a console log in a chat widget is never going to be read.

**From:** clarity, MEDIUM, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 31. Should the plan check require real `## Decisions` and `## Shape` headings, or is finding that text anywhere good enough?

**Context:** Visitors to the site see nothing of this. When Claude presents a plan in plan mode, this hook runs first. It blocks a plan that isn't in the `write-plan` skill's format, so the owner gets the choices first.

**Before this change:** There was no hook. The file is new.

**What this change does:** The hook searches the whole JSON input for the text `## Decisions` and `## Shape`. If either is missing, it blocks the plan and says why.

**Issue:** The finding is real. I ran the hook on a plan containing only `### Decisions` and the sentence "see ## Shape later", and it passed. The harm is small: a badly laid out plan reaches the owner, who can see that for themselves. A plan that ignores the format completely is still blocked.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the script as it is, but make the search match only at the start of a line. In JSON, a line start inside the plan shows up as a literal `\n`, or as the opening quote of the value. So replace the `grep` line with:

`if ! grep -qE "(\\\\n|\": ?\")$heading" <<< "$hook_input"; then`

This needs no JSON parser, so the hook gains no dependency on `jq`. A plan with only `### Decisions`, or with the heading text inside a sentence, would then be blocked. Correct plans would still pass.

**Why:** The `write-plan` skill says the hook rejects a plan with no `## Decisions` or `## Shape` *heading*, and the hook's own comment says "headings". The written intent is therefore headings, and nothing says the loose match was chosen on purpose. Extracting the plan with `jq` would also work, but it's more machinery, and the hook would then rely on `jq` being installed wherever it runs. The one-line change gives the described behaviour at almost no cost.

**Found while deciding:**
- The hook — a plain text search over the whole input — `.claude/hooks/check-plan-format.sh:7-8`
- The `write-plan` skill — a hook rejects a plan with no `## Decisions` or `## Shape` heading — `.claude/skills/write-plan/SKILL.md`
- The roadmap step — asks for a "plan format check", without saying how strict — `docs/roadmap/x-m01-back-online/x-01-bring-in-claude-setup.md`
- Tests, 2026-12-22 — the current hook let the bad plan through. I tested the proposed pattern on its own, not inside the edited hook. It accepted correct plans, including one with Windows line endings and one with a title first. It rejected `### Decisions`, `### Shape`, and the text used or quoted mid-sentence. I used made-up inputs, not one captured from a real plan
- Checked with nothing relevant: the decision-maker's memory (empty), the commit messages, PR 1's description and comments

**Agent confidence:** 65 — the docs say "heading", but the owner may think the loose check already does its job. That would make this `leave`.

**From:** clarity, MEDIUM, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 32. Should `buildAnswersMessage` be split into collecting the answers and writing the message?

**Context:** Visitors to the site see nothing of this. When the owner presses "Send to agent" in the review widget, `buildAnswersMessage` turns their ticks, crosses and notes into the message the agent receives.

**Before this change:** The function didn't exist. The whole file is new.

**What this change does:** One function of about 24 lines goes through every row and sorts it into calls by answer, disagreements and notes. It then builds the message from those.

**Issue:** The function works, but it does two jobs at two levels of detail. The formatting of a titled bullet list is written twice, for disagreements and for notes. A reader has to keep three collections in mind while reading the text-building half. This only matters to whoever edits the widget next.

**Call:** fix

**Kind:** engineering

**Proposed:** Make two small extractions in `review-widget.html`, with no change to the message:
- Move the three collections and the `rows.forEach` loop into `collectAnswers()`, which returns `{ callIdsByAnswer, disagreements, notes }`.
- Add `formatList(title, entries)`, which returns an empty string for no entries, and otherwise a new line, the title with a colon, and one `- ` line per entry. Use it for "Disagree, discuss" and "Notes".

`buildAnswersMessage` then collects the answers, builds the first line and adds the two lists. Go no further: the three `if` lines for Agreed, Not reviewed and Left open can stay. The output must stay exactly the same, because Section 7 of the `review-changes` skill describes that format for the agent to read.

**Why:** The `code-clarity` skill sets no line limit. It asks whether a function can be understood in one look without holding intermediate state in your head, and says to keep each function at one level of detail. This one mixes sorting with string-building, so it misses the second rule clearly and the first one arguably. The skill also welcomes small fixes. The repeated formatting wouldn't justify a change alone, because `code-design` says similar logic can wait. The mixed levels are the main reason.

**Found while deciding:**
- The function — the loop comes first, then the message, with the same list formatting twice — `.claude/skills/review-changes/review-widget.html:376-399`
- The `code-clarity` skill, "Function structure" — one level of detail per function, named steps, no hard line count, extract when it can't be taken in at one look — `.claude/skills/code-clarity/SKILL.md`
- The `code-design` skill, "Tensions" — similar logic can wait, a shared fact can't — `.claude/skills/code-design/SKILL.md`
- The `review-changes` skill, Section 7 — documents the exact message format, so the wording mustn't change — `.claude/skills/review-changes/SKILL.md`
- Checked with nothing relevant: the decision-maker's memory (empty), the roadmap step, the commit messages, PR 1's description and comments

**Agent confidence:** 68 — the repo's own rules point to the split, but whether 24 lines is readable in one look is a matter of taste. No test covers this function, so the before and after messages need comparing when it's fixed.

**From:** clarity, MEDIUM, confidence 55

**User's call:** auto-accepted

**Learned:** no
