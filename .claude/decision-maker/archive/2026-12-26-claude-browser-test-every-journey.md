# claude/browser-test-every-journey · 2026-12-26

Scope: branch against origin/main

## 2. When a browser test that a branch added or changed still fails, what should `open-pr` and `vibe` do before they stop, and may they push the unfinished work to the branch?

**Context:** Visitors never see this. `open-pr` takes a cloud session's branch to a pull request. `vibe` builds a roadmap step, then hands over to `open-pr`. The owner is usually away while they run. The owner asked that Claude run the browser tests a change adds or changes, and said: "Don't push or open it as finished if one fails."

**Before this change:** Neither skill had an exit for a failing browser test, because those tests ran only when the owner asked. The other checks were fixed and run again until they passed. If the final push failed, `open-pr` put back the changes it had set aside in step 1, then stopped.

**What this change does:** It adds three exits, each saying only to stop and tell the user why:
- `open-pr` step 3, before the first push.
- `open-pr` step 5, after the review.
- `vibe` Step 6, before the hand-over.

**Issue:** The finding is real, and this change introduces it. Each exit skips work that later steps do:
- **Changes set aside:** `open-pr` step 1 stashes changes the user wants left out. Only step 8 and step 7's push failure put them back.
- **The review's report:** both skills hold it back until their last step, so the user never sees it or its open calls.
- **Finished work:** at `open-pr` step 5 the review's fixes are committed but not pushed. At `vibe` Step 6 the step's work isn't even committed. Claude Code's documentation says a paused cloud machine can be reclaimed, and that unpushed commits and file edits are then lost.

The new rule in the root `CLAUDE.md` can also be read as forbidding any push while a test fails.

**Call:** fix

**Kind:** engineering

**Proposed:** Save the unfinished work on the branch, and make sure it can't pass for finished. Write the exit once in `open-pr`, and point all three places to it.

1. **`open-pr`: add a short section, "If a browser test keeps failing"**, used by steps 3 and 5 in place of "end the run there and tell the user why". It says to do these in order:
   - Commit the work so far.
   - Run step 2's check for secrets and private details, then push the branch. If something found there can't be taken out, don't push, and say so.
   - If the branch has an open pull request, mark it unfinished, as finding 3 says. If it has none, don't open one.
   - Put back step 1's stash, as step 8 says.
   - Tell the user which test fails, what it says, what was tried, and whether the work was pushed. If step 4 ran, give the review's report with its open calls, last.
   - In `skip-review` mode, go back to the calling skill after the push and the pull request, and let it report.
2. **`vibe` Step 6:** instead of only stopping, skip Step 7, follow that section of `open-pr`, then give Step 8's report with the failing test first. Its lists of plan decisions and calls followed without asking still apply.
3. **Root `CLAUDE.md`, "Checks":** replace "Don't push, or open the pull request as finished, while one of them fails" with: "While one of them fails, don't push in a local session, and don't open the pull request or leave it looking finished in a cloud session. Unfinished work may still be pushed to a cloud session's branch, so it isn't lost."

A failing test would then still stop the run. But the work would be on GitHub, the user's own changes would be back, and the user would see the review.

**Why:**
- Putting back the stash and showing the review follow what the skills already do elsewhere. Step 7 already puts the stash back when it ends early.
- **On pushing, I chose between two readings of the owner's words.** The request pairs "before opening the pull request in a cloud session" with "before a push in a local session". So "don't push" fits local work, where a push publishes the site, and "don't open it as finished" fits cloud work. "As finished" also suggests that an unfinished one is allowed.
- The root `CLAUDE.md` tells cloud sessions to commit to their branch and push it. That publishes nothing. `open-pr` already pushes before its review, with a note that Claude isn't done.
- Not pushing risks losing a whole roadmap step's work. Pushing to a branch marked unfinished costs very little.
- Not opening a new pull request keeps the owner's order: the tests pass first, then it opens.

**Found while deciding:**
- The owner's request — run the added or changed tests before opening the pull request in the cloud, and before a push locally; "Don't push or open it as finished if one fails"
- `open-pr` — the two new exits — `.claude/skills/open-pr/SKILL.md:78`, `:103`; the stash is made at `:48` and put back at `:126` and `:130`; the review's report is held at `:95`
- `vibe` — "Don't commit yet", the held report, and the new exit — `.claude/skills/vibe/SKILL.md:58`, `:64-65`, `:75`
- Root `CLAUDE.md`, "Checks" and "Where to commit" — the new rule, and that a cloud session commits to its branch and pushes it, while a push to `main` publishes the site — `CLAUDE.md`
- Browser tests step, as this change edits it — Claude runs these tests "before it's pushed or its pull request is ready", which also separates a push from a ready pull request — `docs/roadmap/m04-secure-packages/x-01-browser-tests.md:19`
- Changelog, 2026-12-26 — records which tests run and when, but not what happens to unfinished work — `docs/roadmap/changelog/2026-12-26-browser-test-for-every-journey.md`
- Claude Code documentation, "Environment expired", read 2026-12-27 — unpushed commits and file edits aren't restored once the machine is reclaimed; it advises pushing work you want to keep — https://code.claude.com/docs/en/claude-code-on-the-web#environment-expired
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, git history of both skills, comments on [PR 21](https://github.com/Kenneth-Siu/keyboards-and-dice/pull/21) and earlier pull requests, the backlog

**Agent confidence:** 78 — putting back the stash, committing and showing the review are close to certain. The push is my reading of the owner's sentence, so show them that part. If they meant no push at all while a test fails, drop the push, keep the rest, and tell the user the work is only on the session's machine.

**From:** correctness, Medium, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 3. When a browser test keeps failing and the branch already had an open pull request, how should that pull request show that it isn't finished?

**Context:** Visitors never see this. The owner, or a coordinating session, looks at a pull request to decide whether to merge it, and merging publishes the site. GitHub runs no checks here, so the pull request itself shows no failing test.

**Before this change:** `open-pr` wrote "Claude is still reviewing this" only when it opened a new pull request. One that already existed kept its old description until step 7 replaced it. No exit relied on that sentence.

**What this change does:** Step 5 now ends the run if a browser test still fails, and says "The PR's description then still says that Claude isn't done."

**Issue:** The finding is real, and this change introduces it. The sentence is true only for a pull request that this run opened. One that already existed was marked ready if it was a draft, and kept its old description. That could even list checks that passed in an earlier run. So it looks ready to merge, while a test the branch added or changed fails.

A new pull request has a smaller problem. It says Claude is still reviewing, when Claude has stopped, and it doesn't name the failing test.

**Call:** fix

**Kind:** engineering

**Proposed:** Mark the pull request unfinished at the moment the run stops, whoever opened it. This is the third part of the section proposed in finding 2:

- Turn it into a draft with `gh api -X POST repos/{owner}/{repo}/pulls/<number>/ccr/convert_to_draft`.
- Put a note at the top of its description: "Not finished: the browser test '<name>' still fails. Claude stopped here." It takes the place of "Claude is still reviewing this…" if that's there. Keep the rest of the description. Send it from a temporary file, as step 7 does.
- If that request fails, tell the user the pull request still looks finished.

Then delete "The PR's description then still says that Claude isn't done" from step 5. Leave step 3.3 as it is.

GitHub would then refuse to merge the pull request until it's marked ready. Nothing extra is needed to undo this: when a later run passes, step 7 already replaces the description and marks a draft ready.

**Why:**
- The owner asked that a pull request not be opened as finished while one of these tests fails. An existing one that looks finished breaks the same intention.
- Marking it at the exit covers every case: a new pull request, an existing one, and a stop at step 3 before the first push. It can also name the failing test.
- The reviewer's other fix, writing the "still reviewing" text in step 3.3, is weaker. It would replace a good description on every run, would miss a stop at step 3.1, and couldn't say what failed.
- The draft is my addition. A note can be missed, but GitHub won't merge a draft. The skill already handles drafts, so it adds one command.
- This goes with finding 2. If that push goes ahead, the note also explains the unfinished commits. If the owner decides against the push, the note is still needed, and should say that the latest fixes aren't on GitHub.

**Found while deciding:**
- `open-pr` step 3 — an existing pull request is marked ready and otherwise left as it is; only a new one gets the "still reviewing" text — `.claude/skills/open-pr/SKILL.md:80-81`
- `open-pr` step 5 — the sentence that's wrong for an existing pull request — `.claude/skills/open-pr/SKILL.md:103`
- `open-pr` step 7 — replaces the description and marks a draft ready, so a later good run clears both marks — `.claude/skills/open-pr/SKILL.md:122`
- The owner's request — don't push or open it as finished if one fails
- Root `CLAUDE.md` — GitHub runs no checks, by the owner's choice, and a coordinating session may merge pull requests of sessions it started once its own checks pass — `CLAUDE.md`, "Checks" and "Who merges"
- GitHub documentation, read 2026-12-27 — a pull request can be turned into a draft at any time, and nobody can merge it until it's marked ready again — https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/changing-the-stage-of-a-pull-request
- The cloud session's GitHub proxy, 2026-12-27 — its own message lists `ccr/convert_to_draft` beside the `ccr/ready_for_review` address the skill uses. I didn't try it, because it changes a pull request — no link; it's the reply to a refused GraphQL request
- [PR 21](https://github.com/Kenneth-Siu/keyboards-and-dice/pull/21), 2026-12-26 — this branch's own pull request shows the "still reviewing" text on one that the run opened
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, the changelog, git history of these lines, pull request comments

**Agent confidence:** 82 — the owner's words cover the goal, and marking it at the exit is clearly the better of the two fixes. The draft is my judgement. If the owner doesn't want a pull request turned back into a draft, the note alone still fixes the finding.

**From:** docs, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 6. When a check fails in the security check, should the script print its whole output, say where the full log is, or keep printing only the last 60 lines?

**Context:** Visitors never see this. The security check is a cloud session that will run weekly with nobody watching. `runCheck` in `securityCheck/siteChecks.js` runs one command, such as the browser tests, in a closed-off copy of the site. The session then reports what the script printed.

**Before this change:** `runCheck` already printed only the last 60 lines of a failed check. The report only had to name the checks that failed or couldn't run. The browser tests ran only when there was an update to test.

**What this change does:** Every run now runs the browser tests, on `main` when no update was tested. The new `testMain.js` does that through the same `runCheck`. The report must now list each browser test that failed on `main` "by name, and what it said".

**Issue:** Real. Playwright prints each failure's message first, then a closing list of the failed tests' names. In a small trial, each failure took about 28 lines. With six failures, the last 60 lines held only two of the six messages.

- One broken page usually fails twice, at phone and desktop widths. Two broken pages are therefore enough to lose messages.
- When the browser can't start, all 56 or so tests fail. The 60 lines are then nearly all names, and the reason is lost. The skill needs that reason, to tell a broken page from a check that couldn't run.

The full output is saved, but neither suggested fix makes it reliable to find:

- **Printing the log's path:** each copy has one log, `<work>/copies/<copy>.log`, and every command overwrites it. If lint and the browser tests both fail on the update, the path printed for lint ends up holding the browser tests' output.
- **Naming the folder in the skill:** this works for `testMain.js`. It doesn't work when the tests failed on `main` in step 4, because step 5's build can overwrite `copies/main.log` before the report is written.

**Call:** fix

**Kind:** engineering

**Proposed:** Print the whole output of a failed check. In `securityCheck/siteChecks.js`, change the line inside `if (status !== 0)` to `console.log(output)`, and delete `LAST_LINES_COUNT`. Change nothing in the skill for this. A failed check would then show every test's message, for the update and for `main`, with no log to find. A check that passes still prints one line.

**Why:**
- The report can't say what the change asks for without the messages.
- Printing everything is the smallest fix, and it can't point at a log that was overwritten.
- The other scripts already do this: a failed build or failed screenshots print their whole output.
- The cost is length. If every test fails, the output is roughly 1,500 lines. The skill already runs both scripts in the background, so the session can read the output in parts.

This is a third option, not one of the reviewer's two. Choosing it is my judgement.

**Found while deciding:**
- The 60-line cut — `securityCheck/siteChecks.js:6` and `:26`
- What the report must say — `.claude/skills/security-check/SKILL.md:203`. Line 96 also asks the session to say when a check couldn't run at all, such as when there's no browser
- One log per copy, reopened for each command — `securityCheck/siteCopy.js:60-70`
- Step 5 makes the `main` copy again and builds in it — `securityCheck/siteSources.js:10-11`
- Failures that already print everything — `securityCheck/siteComparison.js:114-118`, `securityCheck/siteSources.js:12-16`
- A trial in a scratch folder with this repo's Playwright: three failing tests in two projects gave 168 lines, and the last 60 held two of the six messages — no link
- The 60-line limit came with the first version of the check, 2026-12-26, with no reason given — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/8f81d35de6ef2397c32135ebcca5327bd6b4924a and https://github.com/Kenneth-Siu/keyboards-and-dice/pull/16
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, PR 21's comments (none)

**Agent confidence:** 75 — nobody has decided how much to print. A wish to keep the session's reading short would favour a separate log for each check, with its path printed.

**From:** correctness, Medium, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 8. Should `BROWSER_TESTS` be renamed, so it doesn't look like a list of tests?

**Context:** Visitors never see this. `securityCheck/siteChecks.js` holds the commands the security check runs on the site.

**Before this change:** `"npm run test:browser"` was written straight into the `CHECKS` list, with no name of its own.

**What this change does:** It gives that command a name, `BROWSER_TESTS`. The name is used in the `CHECKS` list and in the new `runBrowserTestsOnMain`.

**Issue:** Real, but small. The constant is one piece of text, a command. Its plural name sits directly above `CHECKS`, which is a list. The code works correctly, and both uses are within 20 lines.

**Call:** fix

**Kind:** engineering

**Proposed:** Rename it to `BROWSER_TEST_COMMAND` in `securityCheck/siteChecks.js`, at lines 3, 4 and 19. Nothing outside the file uses it. The script behaves the same.

**Why:** The naming rules keep plurals for lists, and say to put a value's form in its name where it could be unclear. "Command" is the word this folder's code and tests already use for what gets run.

One small mismatch: `BUILD_COMMAND` in `siteSources.js` is a list of words, while this is one string. That's a different file, and the name is still the clearest choice.

**Found while deciding:**
- The constant and its uses — `securityCheck/siteChecks.js:3`, `:4` and `:19`
- `code-clarity` skill, "Naming variables": plurals for lists, and the form in the name where it's unclear — `.claude/skills/code-clarity/SKILL.md:22` and `:25`
- The similar name in the same folder — `securityCheck/siteSources.js:7`
- Past calls to rename a constant so it says what kind of value it holds, such as `CLOUD_SESSION_CHROMIUM` to `CLOUD_SESSION_CHROMIUM_PATH`. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entries 10 and 12
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the roadmap, git history (the constant is new), PR 21's comments (none)

**Agent confidence:** 75 — a written rule covers it, and it's cheap. The user could find the name clear enough as the name of the whole run.

**From:** clarity, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 11. Should the docs say the security check runs the full browser tests "on every run", rather than "every week", while the weekly schedule isn't finished?

**Context:** Visitors never see this. The root `CLAUDE.md` tells every session when to run the browser tests. The roadmap step `x-01-browser-tests.md` records what was built and what the owner chose about running them.

**Before this change:** `CLAUDE.md` said the security check ran these tests on every update. The step said the tests ran only when the owner asked, and in the security check.

**What this change does:** Both now say the security check runs the full set every week. The new rule itself is that every run of the check does so, whether or not there's an update.

**Issue:** Real, but small. "Every week" depends on step 06, which isn't finished. `.claude/workflow.md` says the scheduled task "may not be there or switched on yet". The schedule's next run is planned for 27 December, so the gap should be short. There's also a lasting fault: "every week" leaves out runs started by hand, which run the full set too.

**Call:** fix

**Kind:** engineering

**Proposed:**
- In `CLAUDE.md:56`, change "The security check also runs it every week." to "The security check also runs it, on every run."
- In `docs/roadmap/m04-secure-packages/x-01-browser-tests.md:19`, change the first sentence to "The full set runs when the owner asks, and in every run of the security check, as [the weekly schedule](06-weekly-schedule.md) says."

Keep the step's link to step 06, rather than moving it to `x-03` as the reviewer suggests, because step 06 holds the rule about every run. Leave the security-check skill's "must run every week" as it is: that sentence gives the owner's reason for the rule. Nothing about how the check works changes.

**Why:** The new wording is true today, stays true if the schedule is paused, and covers runs started by hand. It also matches step 06 and `workflow.md`, which both say "every run". The docs rules say a temporary state must link the step that ends it, and `CLAUDE.md` has no such link. The owner's weekly aim stays recorded in step 06.

**Found while deciding:**
- The owner's request: the weekly security check "must run the full browser tests every week, even when there is nothing to update". It's scheduled to run next on 27 December — no link
- The two sentences — `CLAUDE.md:56`, `docs/roadmap/m04-secure-packages/x-01-browser-tests.md:19`
- The rule, worded as "Every run" — `docs/roadmap/m04-secure-packages/06-weekly-schedule.md:8`, `.claude/workflow.md:27`
- The schedule may not be on yet — `.claude/workflow.md:35`
- `docs-writing` skill: a temporary state links the step that ends it, and a wrong claim is worse than a missing one — `.claude/skills/docs-writing/SKILL.md`, "Keep it true"
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, PR 21's comments (none)

**Agent confidence:** 80 — the owner's own words were "every week", so they may be happy with the present wording, above all once the schedule is running.

**From:** docs, Medium, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 13. Should `review-changes`, and a coordinating session about to merge, also run the browser tests that were added or changed?

**Context:** Visitors never see this. It's about when Claude runs the browser tests, now that GitHub runs no checks. Two places use the older wording, "the checks":

- **`review-changes`** runs the checks after making its own fixes.
- **"Who merges"** in the root `CLAUDE.md` lets a coordinating session merge other sessions' pull requests, once it has run "the checks above itself" on the commit it's about to merge.

**Before this change:** Claude ran browser tests only when asked, so neither place ran them. The test guide said to tell the user when a browser test hadn't been run.

**What this change does:** Claude now runs the browser tests a change adds or changes, before the pull request in a cloud session and before a push in a local one. `open-pr` and `vibe` say so. The other two places are unchanged, and the test guide no longer says to mention a test that wasn't run.

**Issue:** Partly real.

- **`review-changes`:** a small gap. It can write a browser test as a fix, and finish without running it or saying so. `open-pr` and `vibe` run it later. In a local session, the rule in `CLAUDE.md` catches it before the push. Until then, a review the user asked for can present a test that doesn't work.
- **"Who merges":** no real gap. `open-pr` won't finish the pull request while one of these tests fails. Its "checks above" means the four commands in the block, which is how the same file uses the phrase about `test:looks` and `check-links`.

**Call:** fix

**Kind:** engineering

**Proposed:**
- In `.claude/skills/review-changes/SKILL.md`, "Check the fixes", add after the first sentence: "Also run any browser test a fix added or changed, as "Checks" says how." This is narrower than the wording in `open-pr` and `vibe`, so a review doesn't also run every browser test the branch had before it.
- Leave "Who merges" as it is.

A review would then run only the browser tests it wrote or edited itself. `open-pr` and `vibe` would still run all the branch's added or changed ones before the pull request is ready. A coordinating session would still run only the four checks before merging.

**Why:**
- The owner asked for the tests to run at two moments, the pull request and the push, and turned down running more than that. A merge isn't one of those moments, so adding it would be a new rule that the owner hasn't asked for.
- For `review-changes`, the owner's rule already means the test must run before the work goes out. Running it straight after writing it costs one build and a few tests, and lets the review tell the truth about its fix. The owner didn't name this place, so adding it is my judgement.
- The best argument for changing "Who merges" is that GitHub checks nothing, and a merge publishes the site. A pull request could pass its own tests, then break once other work joins it on `main`. Only the full set would catch that reliably, and the owner keeps the full set for the security check and for when they ask.

**Found while deciding:**
- The owner's request: run the added or changed tests before the pull request in a cloud session and before a push in a local one, only those, and make sure `open-pr` and `vibe` lead to it — no link
- The new rule — `CLAUDE.md:54-57`
- "Who merges", 2026-12-23 — written as "the checks above itself, on the commit it's about to merge" — `CLAUDE.md:81`, https://github.com/Kenneth-Siu/keyboards-and-dice/commit/d338344845790f0d6f96ffb3c8c1f76d5ce6ef93
- The same phrase used for only the four commands — `CLAUDE.md:62` and `:63`
- `open-pr` stops while an added or changed browser test fails, and runs them again after the review — `.claude/skills/open-pr/SKILL.md:78` and `:101-103`. `vibe` does the same — `.claude/skills/vibe/SKILL.md:75`
- `review-changes` writes missing tests as fixes, then runs only the checks — `.claude/skills/review-changes/SKILL.md:252` and `:268`
- Changelog, 2026-12-26: the owner chose that GitHub runs no checks, so only Claude's checks before a push do that job — `docs/roadmap/changelog/2026-12-26-no-checks-on-github.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, PR 21's comments (none)

**Agent confidence:** 68 — "Who merges" is the owner's own rule. They may want the coordinating session to run the added tests too, since nothing else checks a merge before it's published. One word from them would settle it.

**From:** design, Low, confidence 55

**User's call:** auto-accepted

**Learned:** no
