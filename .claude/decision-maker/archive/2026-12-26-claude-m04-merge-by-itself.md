# claude/m04-merge-by-itself · 2026-12-26

Scope: uncommitted

## 1. Can the "merge by itself" step be marked finished, when its merge and its wait for the deploy have only been tried against a stand-in for GitHub?

**Context:** Visitors never see this. An `x-` in front of a roadmap file's name means the step is finished. `vibe`, the skill that builds roadmap steps, won't start a step that needs work from an unfinished one. This step lets the security check merge its own pull request, which publishes the site.

**Before this change:** The step was `04-merge-by-itself.md`, unfinished. The security check opened a pull request and never merged it.

**What this change does:** It adds the merge script and the skill's merge step, and renames the file to `x-04-merge-by-itself.md`. It fixes the links in steps 05 and 06. It also adds a note to the step: merging on GitHub itself hasn't been tried, and step 06 asks the first scheduled run to report on it.

**Issue:** The gap is real, and bigger than the one accepted for step 03. There, only a comment and a close command were untried. Here it's the step's main purpose.
- **Never run for real:** the merge request, and the script's wait for the deploy after its own merge.
- **What the rule says:** a step whose criteria can only be checked on `main` keeps its name until they are. Read strictly, that holds this one back.
- **What a failure would do:** if GitHub refuses the merge, the pull request stays open and the report says so. If the deploy fails, the site stays as it was, and the report puts that near the top.

**Call:** leave

**Kind:** engineering

**Proposed:** Keep the `x-`, the links and the note as they are. Say the same in this pull request's description, under "Left for you":
- The merge request and the wait for the deploy have only been tried against a stand-in for GitHub.
- Step 06's first scheduled run reports on them.
- This doesn't hold up merging.

Steps 05 and 06 can then start, and the untried part stays listed in step 06, which is unfinished. The alternative is to put the old name back, mark lines 10 and 13 of the step **After merging**, and undo the two links.

**Why:**
- **It can't be checked soon.** The script merges only a real security update, and `npm audit` found no faults on 26 December 2026. The folder's rules also forbid trying the script on a real pull request.
- **Waiting would go round in a circle.** The planned place to check the merge is step 06's first run. But `vibe` would refuse steps 05 and 06 while this one is unfinished.
- **The plan already expects this.** Step 06 has an **After merging** criterion that names merging and the deploy. This step's own criteria have no such mark.
- **Most of the rest works on GitHub.** I ran the script's main read requests against pull request 16, and the answers were what the script expects. Only the merge request itself is unproven.
- **Steps 01 and 03 were marked finished with something still untried on GitHub.** The strongest case the other way is step 02, which kept its name until the owner confirmed a job. The owner could do that job at once.

Choosing between the rule's strict wording and these reasons is my judgement.

**Found while deciding:**
- Roadmap rule: every criterion must be checked, and the name waits when some can only be checked on `main` — `docs/roadmap/CLAUDE.md:17`
- The two criteria, with no **After merging** mark, and the note on what was tried — `docs/roadmap/m04-secure-packages/x-04-merge-by-itself.md:10`, `:13`, `:21`
- Step 06: the first scheduled run's report says whether merging and the deploy worked, or "not tried" — `docs/roadmap/m04-secure-packages/06-weekly-schedule.md:11`
- `vibe` skill: stops when a step needs work from an unfinished one, even if only final checks are left — `.claude/skills/vibe/SKILL.md:29`
- The scripts' rules: never run `mergeUpdate.js` to try it out on a real pull request — `securityCheck/CLAUDE.md`
- My read-only requests, 2026-12-26: the comparison, a merge commit's parents, the workflow runs for a pull request and a push, and the lookup by branch all gave what `securityCheck/updateMerge.js` expects. I didn't send a merge request — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/16
- Closest past call: step 03 kept its `x-` with the gap written down. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-security-check.md`, entry 1. It also records that `npm audit` found nothing
- Pull request 16, merged 2026-12-26: its description listed that call for the owner to overrule, and what wasn't tried — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/16
- Step 01's similar call, also auto-accepted — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 24
- Step 02 waited for a **By hand** job, then was renamed — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/15
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the milestone's changelog entry, comments on pull requests 13 to 16 (none). This branch has no pull request yet

**Agent confidence:** 62 — a strict reading of the rule would put the old name back, and the untried part is the heart of the step. If the owner wants to see one real merge before calling it done, the call changes.

**From:** design-reviewer and correctness-reviewer, medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 2. When an earlier security update is still open and nothing is wrong with it, should the next run test it again and merge it, or leave it for the owner?

**Context:** Visitors never see this. The security check is planned to run every week with nobody watching. It keeps one pull request open at most, and merges its own when every check passes and the built site stays the same.

**Before this change:** The check never merged. If an open pull request already held the same update, it left it for the owner and said so. That was right, because only the owner could merge.

**What this change does:** It lets the check merge the pull request it opened in the same session. The rule for an earlier pull request didn't change: if it holds the same update, leave it open and go to the report.

**Issue:** Real, and introduced by this change. The merge script can refuse for reasons that say nothing against the update:
- `main` moved while it waited;
- GitHub returned errors, or its checks took over 30 minutes;
- a check couldn't run that day, such as when there was no browser.

A run that's cut short after opening its pull request ends the same way.

The next run sees the same two package files, skips the tests and never tries to merge. The merge script couldn't merge it anyway, because it accepts only a pull request from the current session's branch. So a safe fix waits for the owner every week. Also, that run tested nothing, yet step 8 asks it to say what failed.

Step 6.1 has the same gap: if leaving fixes out makes the update match the earlier pull request, it goes straight to the report.

**Call:** fix

**Kind:** engineering

**Proposed:** Always test the update again, and let the result decide. In `.claude/skills/security-check/SKILL.md`:
1. **Step 2:** when there's an update to make and an earlier pull request, go to step 3 whether or not the files match. Move the commands that compare the files to step 6, their only remaining use.
2. **Step 5's last line:** go to step 8 only when there's no update to make.
3. **Step 6.1:** if there's an earlier pull request, compare its files with the final update.
   - **The same, and step 4 didn't say the built files are the same:** leave it open and go to step 8. It still needs the owner.
   - **Otherwise:** carry on. Open the new pull request, close the earlier one, and go to step 7.
4. **Step 8:** the reason for not merging comes from this run's own tests, so the wording works as it is.
5. **`x-04-merge-by-itself.md`:** add a criterion: "If an earlier pull request holds the same update, the check tests it again. If it can now be merged, a new pull request replaces it and is merged. Otherwise the earlier one stays open." Say that this changes step 03's rule for that case, because the check couldn't merge then.

A safe fix that was held up then goes out on the next run. One that needs the owner stays in the same pull request, with a fresh reason in the report. No run ends with two of its own open.

The cost is reading and testing the same update again each week while one is waiting. If GitHub's own checks keep failing on an update that passes here, it's also replaced each week, and the report says why.

**Why:**
- The step says to merge when every check passes and the files are the same. The milestone is meant to take little of the owner's time. Leaving a safe fix for them works against both.
- Step 03's rule against a second pull request was written when the check never merged. Replacing one doesn't leave two open, and that step already allows it when the update has changed.
- Testing again is simpler than the reviewer's version, which depends on why the earlier one wasn't merged. That reason would come from its description, and a run that was cut short may not have written one. Testing again also catches a check that failed last time because of a fault since fixed on `main`.
- Letting the script merge an earlier session's pull request would break the rule that it merges only the one it opened itself.

Decide this with finding 3, because both change what happens to an earlier pull request.

**Found while deciding:**
- The skill: skips to step 5 when the files are the same — `.claude/skills/security-check/SKILL.md:63`. The same skip after leaving fixes out — `:123`, `:127`. A refusal leaves the pull request open — `:143`. The report must say why — `:157`
- The merge script: looks only for a pull request from the current branch, and refuses when `main` has moved or the checks take too long — `securityCheck/updateMerge.js`, `findMergeablePullRequest` and `waitForWorkflow`
- This step: merges when everything passes, and never merges anyone else's — `docs/roadmap/m04-secure-packages/x-04-merge-by-itself.md:8`, `:12`
- Step 03: no second pull request, say so when the update is the same, replace it when it has changed — `docs/roadmap/m04-secure-packages/x-03-security-check.md`, "Making the update"
- The milestone's purpose: fixes tested and published with little of the owner's time — `docs/roadmap/README.md`, the M4 row
- Changelog, 2026-12-26: the owner chose that the check merges by itself — `docs/roadmap/changelog/2026-12-26-secure-packages-planned.md`
- Past call that a run should tidy up its own earlier pull request. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-security-check.md`, entry 2
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, `docs/roadmap/backlog.md`, comments on pull requests 13 to 16 (none). This branch has no pull request yet

**Agent confidence:** 77 — the plan's purpose clearly points this way, but step 03's written rule says to leave a pull request that's the same. The owner may prefer to retest only when the earlier one wasn't waiting on a failed check or a changed file.

**From:** correctness-reviewer and docs-reviewer, medium, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 3. When the check merges the safe fixes and leaves out one that needs the owner, how should the owner still get a pull request for the one left out?

**Context:** Visitors never see this. Some security fixes change nothing on the built site, so the check can merge them alone. Others change a built file, so the owner decides. Call the safe one Y and the owner's one X.

**Before this change:** The check put every fix that passed the checks in one pull request, X and Y together, and the owner merged it.

**What this change does:** When only some fixes change the built files, the check leaves those out and merges the rest. The skill says a fix left out "isn't lost", because the next run opens a pull request for it "if it's the only kind left".

**Issue:** Real, and introduced by this change. Suppose X is waiting in an open pull request, and a later run finds Y:
1. The new update holds only Y.
2. Its pull request replaces the earlier one, so X's is closed.
3. Y is merged, and X has no pull request until a later run.

Usually that's a week's delay, and the report does list X as left out. But if each week brings another safe fix, X keeps being put off. X is also put off when both are found in the same run, with no earlier pull request.

**Call:** fix

**Kind:** engineering

**Proposed:** Offer the rest in the same run. In `.claude/skills/security-check/SKILL.md`:
1. **Step 7, "Merged":** if the deploy worked, and step 4 left out a fix because it changes a built file, start again from step 1 with a new work folder. Do this once in a run. `main` now has the safe fixes, so the second pass finds only the rest and opens a pull request for the owner.
2. **Step 4:** replace the "isn't lost" paragraph. Say that step 7 goes back for these fixes after a merge. If the safe ones weren't merged, the next run finds the fault again.
3. **Step 6.5:** when a fix from the earlier pull request was left out, say so in the comment that closes it.
4. **Step 8:** cover both passes in one report. Move "the pull request that's waiting for the owner" above "the update was merged and published", and say both when both happened.
5. **`x-04-merge-by-itself.md`, line 9:** add "then opens a pull request for the ones left out, for the owner".

A run that finds both kinds then ends with the safe fixes published and one open pull request for the rest. It takes longer: another round of tests, after waiting for the deploy.

One gap stays. If merging Y is refused, X waits for the next run. With finding 2's fix, that run tests Y again and merges it if it can, then opens X's.

**Why:**
- The owner is meant to decide on fixes that change the site. They can't if the pull request was closed and nothing replaced it.
- Leaving the earlier one open, the reviewer's first option, has problems. It was tested on the old `main`, and will usually conflict after Y is merged, because both change `package-lock.json`. If merging Y were refused, two pull requests with the same title would be open, and the skill expects only one.
- Starting again needs no new script. The branch has nothing of its own left after the merge, so step 1's checks pass and it catches up with `main`.
- Step 06 wants the report's first line to say when something needs the owner. Today's order would put the merge first.

Going back in the same run, rather than accepting a week's delay, is my judgement.

**Found while deciding:**
- The skill: "isn't lost… if it's the only kind left" — `.claude/skills/security-check/SKILL.md:109`. Closing the earlier pull request — `:131`. The order of the report — `:153-158`
- This step: leave out the fixes that change built files, and merge the rest. It doesn't say when the owner gets the others — `docs/roadmap/m04-secure-packages/x-04-merge-by-itself.md:9`
- Step 06: when something needs the owner, the report's first line says so — `docs/roadmap/m04-secure-packages/06-weekly-schedule.md`
- Step 05: later, a fix that changes only scripts and styles is merged if no screenshot differs, so fewer fixes will wait. Going back for the rest still fits — `docs/roadmap/m04-secure-packages/05-compare-screenshots.md`
- The merge script makes an ordinary merge commit, so the branch can catch up with `main` afterwards — `securityCheck/updateMerge.js`, `merge`. I confirmed this in git on pull request 16's merge
- The repo's settings on GitHub, read 2026-12-26: a merged branch is deleted there, so the second pass's push makes it again
- Changelog, 2026-12-26: the owner decides about anything that isn't safe to merge alone — `docs/roadmap/changelog/2026-12-26-secure-packages-planned.md`
- Past call on not leaving an earlier pull request open without saying so. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-security-check.md`, entry 2
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, `docs/roadmap/backlog.md`, comments on pull requests 13 to 16 (none). This branch has no pull request yet

**Agent confidence:** 70 — the evidence says the owner should get to decide on these fixes, but nothing says how soon. If a week's delay is fine, a smaller fix would do: name X and its closed pull request in the report.

**From:** correctness-reviewer, medium, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 4. Should the security check keep using GitHub's merge request, which leaves a gap of a second or two in which `main` can move, or publish by moving `main` itself, which closes the gap?

**Context:** Whatever is on `main` becomes the live site. The security check may put its own package update there without asking, but only when the update leaves the built site exactly the same. That comparison is made against one particular commit of `main`. If `main` has moved, nobody has compared the site that results.

**Before this change:** The check never merged. It opened a pull request and the owner merged it.

**What this change does:** `updateMerge.js` waits for GitHub's checks, then confirms that `main` is still the commit the update was tested on. It compares the pull request's files, then sends the merge request with the exact tested commit. Afterwards it looks at which `main` the update was merged onto. If that was a newer one, it prints a message, and the skill puts that near the top of its report.

**Issue:** Real, and introduced here. GitHub's merge request can insist on the pull request's commit, but not on `main`'s. The step says the script "refuses if `main` has changed since", and for the last second or two it can't.

The harm is smaller than "the untested mix is published" suggests:
- The deploy runs every check on the mix before publishing it, browser tests included. Only the file-by-file comparison is missed.
- If both changes touch the same lines, GitHub refuses the merge.
- Something has to land on `main` in those one or two seconds.

**Call:** fix

**Kind:** product

**Proposed:** Keep the merge request and the message afterwards. Write the gap down in the step file, under **Known risks**, for example: "`main` could also move in the second or two between the script's last look and the merge, because GitHub can't insist on `main`'s commit when it merges. The deploy still runs every check on the result, and the script says it happened."

The script then behaves as it does now, and the plan no longer promises more than it does. The root `CLAUDE.md` needs no change: it lists what the script checks, and the script does check this. The skill already covers what to report.

The alternative is to replace the merge with `PATCH git/refs/heads/main` and `force=false`. GitHub then moves `main` only if nothing else has landed, so the gap is gone. The cost is that the session updates `main` directly, and the pull request gets no merge commit.

**Why:**
- The owner's rule is that a cloud session never pushes to `main`. The one exception is that this check may merge the pull request it opened. Moving `main` directly is a push in all but name, so it would widen that exception to close a tiny gap.
- The coordinating session asked for "the merge request" to be given the exact tested commit, and this does that.
- GitHub calls a pull request that's marked as merged this way an "indirect merge", and says it's uncommon and can affect automation.
- One line in the step pulls the other way: "when the check isn't sure, it doesn't merge". I put the rule about `main` first, because the deploy's checks still stand behind the gap. That choice is my judgement.
- I labelled this product because it accepts a small risk to what gets published.

**Found while deciding:**
- The step — the script refuses if `main` has changed; when the check isn't sure, it doesn't merge; the known risks don't mention this gap — `docs/roadmap/m04-secure-packages/x-04-merge-by-itself.md:10`, `:18`, `:20`
- Root `CLAUDE.md` — a cloud session never pushes to `main`; the security check may merge only its own pull request — `CLAUDE.md:70`, `:81`
- The coordinating session's instruction — "Give the merge request the exact commit that was tested" — quoted in the task I was given
- The code — last look at `main`, then a comparison, then the merge; a comment already explains why it only warns — `securityCheck/updateMerge.js:53-57`, `:69-74`, `:82-88`
- The skill — reports a `main` that moved just before the merge — `.claude/skills/security-check/SKILL.md:145`, `:154`
- The deploy workflow — a push to `main` runs all the checks before the deploy job — `.github/workflows/check-and-deploy.yml`
- GitHub's documentation — the merge request's `sha` must match the pull request's head, and nothing is offered for the base — https://docs.github.com/en/rest/pulls/pulls?apiVersion=2022-11-28
- GitHub's documentation — with `force` off, updating a reference works only as a fast-forward — https://docs.github.com/en/rest/git/refs?apiVersion=2022-11-28
- GitHub's documentation, on indirect merges — https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, git history (new file), the GitHub API (no pull request for this branch yet)

**Agent confidence:** 72 — it changes if the owner sees moving `main` from the script as just another way of merging. I didn't test whether the cloud session's proxy allows that request.

**From:** correctness-reviewer, low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 5. Should one failed request to GitHub while the script waits stop the whole script, or should it try again?

**Context:** A visitor sees no difference. After opening its pull request, the security check runs a script that waits for GitHub's checks, merges, then waits for the deploy and says whether it worked. While it waits, it asks GitHub for the status every 15 seconds.

**Before this change:** There was no merge script, and nothing waited for a deploy.

**What this change does:** `waitForWorkflow` asks until the run is finished, or 30 minutes pass. If any request fails or takes over a minute, the script stops with that error. The skill says what to do next:
- **Before the merge:** run the script once more if the error came from GitHub.
- **After the merge:** look at the newest runs on `main`, and report whether the deploy worked.

**Issue:** Real, but small. A brief fault at GitHub stops the script, but it can't cause a wrong merge. The result still gets reported, because the session finishes the job from the skill's instructions.

It's also less exposed than "up to 30 minutes, twice" suggests. The last 13 runs on `main` each finished in about 1 to 2 minutes, so each wait is roughly 5 to 10 requests.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. A failed request stops the script, and the session follows the skill: one more try before the merge, or a look at the deploy after it. If a weekly run ever stops this way, add the retry then, inside the waiting loop only.

If the user prefers the retry now, catch the error around the one request in `waitForWorkflow`, print it, and carry on to the next wait. The final look at the pull request and the merge itself should still stop at the first error.

**Why:**
- The step asks that after a merge the check "waits for the deploy and says whether it worked". The check is the whole skill, not only the script, and the skill still does that.
- The `yagni` rule says to build only what's needed now. Nothing has shown these requests failing, and a recovery is already written down.
- Stopping is the safe direction, because the script can't merge after an error.
- An earlier call deleted a retry from the link checker because no run had needed it. It was only `auto-accepted`, so it's weak evidence.

**Found while deciding:**
- The code — the waiting loop, and the one place requests are made — `securityCheck/updateMerge.js:100-124`
- The skill — both recoveries — `.claude/skills/security-check/SKILL.md:143`, `:145`
- The step — says whether the deploy worked — `docs/roadmap/m04-secure-packages/x-04-merge-by-itself.md:13`
- GitHub's run history, read 2026-12-26 — 13 runs on `main`, all successful, each finished in about 1 to 2 minutes — https://github.com/Kenneth-Siu/keyboards-and-dice/actions/workflows/check-and-deploy.yml
- `yagni` — `.claude/skills/code-design/SKILL.md`
- Past call to delete the link checker's retry, `auto-accepted` — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads.md`, entry 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history (new file), the GitHub API (no pull request yet)

**Agent confidence:** 65 — the check is meant to run weekly with nobody watching, so the user may think a few lines are worth it. A run that really stopped this way would change the call.

**From:** correctness-reviewer and design-reviewer, low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 6. When GitHub cancels the deploy because a newer one replaced it, should the script follow the newer one instead of saying the deploy didn't work?

**Context:** A visitor sees no difference: the newer deploy publishes both changes. Only the security check's report to the owner is affected.

**Before this change:** No script reported on deploys.

**What this change does:** After the merge, the script waits for the deploy of that merge. Any ending other than success gives "Merged, but the deploy didn't work. It ended as "cancelled"", with a link to the run.

**Issue:** Real, but rarer than the reviewer says. Deploys of `main` run one at a time, and GitHub keeps only the newest one waiting. So the merge's deploy is cancelled this way only if both of these happen:
- **An earlier run on `main` is still going when the merge lands.** The script merges only if `main` hasn't moved since the update was tested. By then it has also waited for the pull request's own checks. A normal run on `main` takes about 1 to 2 minutes, so the last one has long finished. It would take a run that got stuck or was started by hand, or a push in the tiny gap from finding 4.
- **Another push lands before that run ends.**

The result would be a false alarm in one report, with a link that leads to the answer.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. A cancelled deploy is reported as one that didn't work, with the word "cancelled" and a link. The owner can see that a newer deploy followed it.

If the user wants it covered, the smallest change is one sentence in the skill's step 7: if the deploy ended as "cancelled", look at the newest run on `main` before reporting.

**Why:**
- The `yagni` rule says to build only what's needed now, and this needs two unlikely things together.
- The message is true as it stands: that deploy was cancelled.
- A run can also be cancelled by hand. Then there may be no newer one, and the owner should hear about it. Treating every "cancelled" as fine would hide that.
- A false alarm is the safe mistake, because nothing gets merged or undone because of it. The skill says never to merge again to fix a failed deploy.

**Found while deciding:**
- The code — the message, with the ending and the link — `securityCheck/updateMerge.js:90-98`
- The workflow — one group for each branch, and runs on `main` aren't cancelled once started — `.github/workflows/check-and-deploy.yml:12-14`
- GitHub's documentation — by default only one run can wait in a group, and a newer one cancels it — https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency
- GitHub's run history, read 2026-12-26 — all 13 runs on `main` succeeded and none was cancelled — https://github.com/Kenneth-Siu/keyboards-and-dice/actions/workflows/check-and-deploy.yml
- The skill — what to do after "Merged", and never merging twice — `.claude/skills/security-check/SKILL.md:145`
- `yagni` — `.claude/skills/code-design/SKILL.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, the roadmap step, git history (new file), the GitHub API (no pull request yet)

**Agent confidence:** 80 — runs on `main` becoming much slower, or a real false alarm, would change the call.

**From:** correctness-reviewer, low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 7. Should the script check for itself that the pull request comes from this session's branch, when it has already asked GitHub for only that branch?

**Context:** A visitor sees no difference. The security check may merge its own pull request and nobody else's, and a merge publishes the site. This code picks which pull request that is.

**Before this change:** The check never merged, so nothing had to pick one.

**What this change does:** It asks GitHub for open pull requests into `main` from this repo's branch. It then goes through the answer and takes only one whose branch and repo match. If there's none, it refuses.

**Issue:** The repeat is real, but it isn't redundant. GitHub ignores the branch filter when it can't read it, and lists every pull request instead. I tried this on this repo with read-only requests:

| Filter sent | What came back |
| --- | --- |
| A real branch | Only that branch's pull request |
| A branch that doesn't exist | Nothing |
| The owner with no branch name | Pull requests from other branches |
| A word with no owner | Pull requests from other branches |

The third row is what this script would send if no branch were checked out, because its branch name would then be empty. So taking the first result could pick someone else's pull request. The later check on the exact commit should still refuse it, but the reason would be confusing. The code doesn't explain any of this.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the second check exactly as it is, and add a one-line comment above the request, such as:

`// Check the branch again: GitHub ignores a head filter it can't read, and lists every pull request.`

The behaviour stays the same. The `?.` stays too: an unfiltered list can include a pull request from a deleted fork, which has no repo.

**Why:**
- The step says the session never merges anyone else's pull request. This is the code that keeps that promise, and the trial shows GitHub's filter can't be relied on alone.
- Three tests already cover it: a fork with the same branch name, a deleted fork and another branch. So the check looks deliberate, and only the reason is missing.
- Without a comment, the next person to tidy up could remove it, as this reviewer suggested.

**Found while deciding:**
- The code — the filter and the second check — `securityCheck/updateMerge.js:42-44`
- The tests — the fork, deleted fork and other branch cases — `securityCheck/updateMerge.test.js:133-147`
- The step — never merges anyone else's pull request — `docs/roadmap/m04-secure-packages/x-04-merge-by-itself.md:12`
- Root `CLAUDE.md` — it may merge the one it opened, "and no other" — `CLAUDE.md:81`
- My trial against GitHub, 2026-12-26, in the table above. It used closed pull requests as well as open ones — https://github.com/Kenneth-Siu/keyboards-and-dice/pulls?q=is%3Apr
- GitHub's documentation — the filter has the form `user:ref-name`, and it doesn't say what happens when that's wrong — https://docs.github.com/en/rest/pulls/pulls?apiVersion=2022-11-28
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive, git history (new file), the GitHub API (no pull request for this branch yet)

**Agent confidence:** 88 — little would change it. The user might prefer to refuse an empty branch name instead, but that covers only one of the ways the filter can fail.

**From:** design-reviewer, low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 8. Should the script that finds which packages are on the published site refuse links, as the new rule says, or be named as an exception to the rule?

**Context:** Visitors never see this. The security check updates packages with known faults. It runs packages' code only in a closed-off copy of the site, because the code may be harmful. The check's own scripts run outside that copy, next to the session's keys. `findPackagesOnSite.js` says whether a faulty package is on the published site. It builds `main` in a closed-off copy, then `siteSources.js` reads the source maps that the build made. A source map lists which files went into a built script.

**Before this change:** `siteSources.js` worked as it does now, following any link it met. No rule forbade that.

**What this change does:** It adds the rule "Never follow a link in a copy once packages' code has run in it" to `securityCheck/CLAUDE.md`. `builtSite.js` follows the rule. `siteSources.js` isn't changed, so it breaks the rule from the day the rule is written.

**Issue:** The finding is real. The code is older, but the contradiction is new.
- During the build, a harmful package on `main` could replace a `.map` file with a link to a file of keys. The script would open that file outside the closed-off copy.
- I tried it with a made-up key. The error printed the start of the file: `Unexpected token 'F', "FAKE_KEY=a"... is not valid JSON`.
- Only about 10 characters get out, and only into the session's output. It also takes a harmful package that's already on `main`. So it's unlikely, but the closed-off copy exists to stop exactly this.

**Call:** fix

**Kind:** engineering

**Proposed:** Make `siteSources.js` obey the rule, with no exception.
1. Move the link-refusing file listing from `builtSite.js` to `siteCopy.js`, and export it, for example as `listFilesInCopy(copyFolder, folder)`. Use it in both files.
2. **Check every folder on the way down, not only the last two.** The current listing checks `folder` and its parent. That's enough for `build/client`. The source maps are one level deeper, in `build/with-source-maps/client`, so a linked `build` folder would get through.
3. In `siteSources.js`, check the build's exit status before listing files. Otherwise a failed build gives "no such file" instead of the build's own error. Then keep the files that end in `.map`.
4. Reword the errors from "can't be compared" to something like "can't be read safely", because nothing is compared here.
5. Add a test that a linked `.map` file is refused, and one for a linked `build` folder. In the existing test "throws when the build makes no source maps", make the empty folder, as a real build would.
6. In `securityCheck/CLAUDE.md`, name the shared function instead of `builtSite.js`.

`findPackagesOnSite.js` would give the same answers as now, but would stop if it met a link.

**Why:**
- The rule's reason fits this script exactly: it reads the machine's files after packages' code has run.
- An exception would need a reason it's safe, and the trial shows it isn't.
- The listing would have two real users, so sharing it isn't guesswork.
- The older code is in scope because this change writes the rule that it breaks.

This goes with finding 9. Both change `siteCopy.js` and `siteSources.js`, so make them together.

**Found while deciding:**
- The new rule — `securityCheck/CLAUDE.md:9`
- The code that follows links: `globSync`, then `readJson` — `securityCheck/siteSources.js:14-16`, `securityCheck/npm.js`
- The listing that refuses links, which checks only the folder and its parent — `securityCheck/builtSite.js:45-61`
- Security check step — packages' code runs with no keys and no access to GitHub — `docs/roadmap/m04-secure-packages/x-03-security-check.md`, "Keeping harmful code out"
- Trial in a copy outside the repo, 2026-12-26 — the current listing followed a linked `build` folder when given the deeper path. A version that checks every folder refused links at all four levels. The security check's tests, lint and formatting passed, after the test change in point 5
- Commit that added `siteSources.js`, 2026-12-26 — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/8f81d35
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (nothing on links in a copy), `docs/roadmap/backlog.md`. The branch has no PR.

**Agent confidence:** 84 — the written rule covers this directly, and the leak is proven. The user may prefer to do it as a separate change, because the code is older than this step.

**From:** docs-reviewer and design-reviewer, medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 9. Should making a copy of the site and checking that it's closed off become one function?

**Context:** Visitors never see this. The security check makes copies of the site and runs packages' code in them. `siteCopy.js` has one function that makes and installs a copy, and another that tries to break out of it to prove it's closed off. Every caller has to call both, in the right order, before running anything.

**Before this change:** Two files used the pair: `siteChecks.js` and `siteSources.js`. `siteChecks.js` already skipped the break-out check for its copy of `main`.

**What this change does:** `builtSite.js` adds a third use, for the two builds it compares.

**Issue:** The finding is real, but nothing is unsafe today.
- The unchecked copy of `main` is made only after the same script has passed the break-out check, on the same machine, minutes earlier.
- The risk is later: a new caller can forget the check, and nothing would say so. When I deleted the check from `builtSite.js`, and then from `siteSources.js`, every test still passed both times.

**Call:** fix

**Kind:** engineering

**Proposed:** In `siteCopy.js`, make one exported function that installs the copy, checks that it's closed off and returns the folder. `makeSealedCopy(workFolder, copyName)` would be a clear name.
- Use it for every copy in `builtSite.js`, `siteChecks.js` and `siteSources.js`.
- Stop exporting `checkCopyIsSealed`, and drop the name `makeInstalledCopy`.

Every copy would then be checked, including the copy of `main` made after a failed check. No caller could skip it by mistake. The scripts' results would stay the same.

**Why:**
- The design rules say to extract on the third use, and this is the third.
- The rules also say not to leave the caller a decision the module can make itself. Whether to check the copy is one of those.
- The reviewer's one downside, an extra check before `main`'s checks, hardly matters: a break-out check took about 0.1 seconds here.
- The next step adds screenshots of `main` and of the update, so another caller is likely. The case doesn't depend on that.

This also settles finding 12, and shares files with finding 8.

**Found while deciding:**
- The three uses, and the copy of `main` with no check — `securityCheck/builtSite.js:14-15`, `securityCheck/siteChecks.js:8-9` and `:14`, `securityCheck/siteSources.js:10-11`
- `code-design` skill, `second-consumer` and `pull-complexity-down` — `.claude/skills/code-design/SKILL.md`
- Trial in a copy outside the repo, 2026-12-26 — with the one function, all the security check's tests passed. After I deleted the check inside it, the test "runs no check when the copy isn't closed off" failed, as it should
- Past call that this check should run before every use of a copy. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-security-check.md`, entry 4
- Step 05 — takes screenshots of `main` and of the update on the same machine — `docs/roadmap/m04-secure-packages/05-compare-screenshots.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history (one earlier commit). The branch has no PR.

**Agent confidence:** 82 — a written design rule covers this, and the change removes code. The new function's name is the only open part.

**From:** design-reviewer and clarity-reviewer, low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 10. Should `updateMerge.js` and `testedUpdate.js` get names that can't be mixed up with the commands `mergeUpdate.js` and `testUpdate.js`?

**Context:** Visitors never see this. In `securityCheck/`, some files are commands that a session runs. Others hold the logic, which tests can load. `mergeUpdate.js` is the command that merges the update and publishes the site.

**Before this change:** The logic files had names of their own. `testUpdate.js` used `siteChecks.js`, and `findPackagesOnSite.js` used `siteSources.js`.

**What this change does:** It adds the command `mergeUpdate.js`, with its logic in `updateMerge.js`. It also adds `testedUpdate.js`, the logic behind `testUpdate.js`. That file runs the tests, and saves and reads the record of what was tested.

**Issue:** The finding is real. Each pair uses the same words in another order or tense, and the names don't say which file is the command. The harm is small, because running a logic file does nothing, and `mergeUpdate.js` refuses an update that hasn't been tested. But it's easy to open, edit or name the wrong one, and one of them publishes the site.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the command names, because the skill and the root `CLAUDE.md` use them. Rename the logic files after what they hold:
- `updateMerge.js` to `pullRequestMerge.js`, and its test to `pullRequestMerge.test.js`.
- `testedUpdate.js` to `testRecord.js`. All three of its functions deal with the record or the commit saved for it.

Then fix the imports in `mergeUpdate.js`, `testUpdate.js`, `planUpdate.js`, `siteChecks.test.js` and the renamed files. No doc or skill mentions the logic files by name, so nothing else changes. The scripts would work exactly as they do now.

**Why:**
- The `code-clarity` skill says to name a file after what it holds. The older scripts already do that.
- Two of the four files are new, and so is the clash. Renaming costs least now, before step 05 adds more to them.

The two names are the reviewer's suggestions. That they're the best ones is my judgement.

**Found while deciding:**
- `code-clarity` skill — files are named after what they hold, modules are concrete nouns, and small fixes are welcome — `.claude/skills/code-clarity/SKILL.md`
- The older pattern, a command beside a logic file with its own name — `securityCheck/findPackagesOnSite.js` and `securityCheck/siteSources.js`, `checkLinks.js` and `linkedAddresses.js`
- Where the command names are used — `.claude/skills/security-check/SKILL.md:21`, `:24`, `:92` and `:138`, `CLAUDE.md:81`, `securityCheck/CLAUDE.md:10`
- What `testedUpdate.js` holds — `saveMainCommit`, `testUpdateAndSaveRecord` and `readTestRecord` — `securityCheck/testedUpdate.js`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (nothing on a clash like this). The branch has no PR.

**Agent confidence:** 76 — the naming rules point this way and it's cheap. The user might pick other names.

**From:** design-reviewer and clarity-reviewer, low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 11. Should the path to the built site, `build/client`, be kept in one place, now that a third script uses it?

**Context:** Visitors never see this. The build puts the finished site in `build/client`. The browser tests and the link checker read it from there, and the deploy workflow publishes it.

**Before this change:** `checkLinks.js` and `browserTests/siteTest.js` each had their own `PUBLISHED_FOLDER = "build/client"`. The deploy workflow and `CLAUDE.md` also write the path out.

**What this change does:** `builtSite.js` adds a third constant with the same value, called `BUILT_SITE_FOLDER`. It uses it inside the two copies it compares.

**Issue:** The repeat is real, but it can't cause a wrong merge. The copies are made fresh, so there's never an old `build/client` to compare by mistake. If someone moved the folder and missed this place, the script would stop with "no such file" and save no test record. The merge script refuses without one.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. If the folder ever moves, searching the repo for `build/client` finds every place, and a missed one stops with an error.

Keep the name `BUILT_SITE_FOLDER` too. The other two constants point at the site that gets published. This one points at a folder in two test copies, and neither is ever published.

If the user prefers one copy, `src/config.js` is the place. `checkLinks.js` already imports from it, and it loads no packages, so the security scripts could too.

**Why:**
- An earlier review left the second copy alone, because sharing a constant wouldn't give the path one home. The workflow has to write it out, and `react-router.config.js` decides it. Both are still true.
- The design rule `one-fact-one-home` pulls the other way, and says the number of copies doesn't matter. But its test is whether copies that differ would cause a bug. Here they'd cause a clear stop.
- Extracting on the third use is for similar logic, not for a repeated value, so a third copy alone doesn't change the earlier call.

**Found while deciding:**
- Past call to leave the same path repeated. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 23
- Past call to leave a repeated folder name for the same reasons. Also auto-accepted — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 3
- Every place the path is set or used — `react-router.config.js:6`, `checkLinks.js:15`, `browserTests/siteTest.js:4`, `.github/workflows/check-and-deploy.yml:38`, `CLAUDE.md:58`, `securityCheck/builtSite.js:5`
- The merge script refuses when there's no test record — `securityCheck/testedUpdate.js`, `readTestRecord`
- `code-design` skill, `one-fact-one-home` and `second-consumer` — `.claude/skills/code-design/SKILL.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`. The branch has no PR.

**Agent confidence:** 64 — the earlier call covers this path, but the user never looked at it. A strict reading of `one-fact-one-home` would change it, and the fix is only a few lines.

**From:** design-reviewer, low, confidence 75

**User's call:** auto-accepted

**Learned:** no

## 12. Does the comparison of the two builds need its own test that it stops when a copy isn't closed off?

**Context:** Visitors never see this. When every check passes, the security check builds the site with and without the update and compares the files. Both builds run packages' code, so each copy is first checked to be closed off.

**Before this change:** There was no comparison. One test, "runs no check when the copy isn't closed off", covered the copy that the checks run in.

**What this change does:** `makeBuiltCopy` in `builtSite.js` checks each copy before building in it. No test covers that check.

**Issue:** The gap is real. I deleted the check from `builtSite.js` and all 116 of the security check's tests still passed. The risk is small there, because the same check has just passed on the same machine. The same gap in `siteSources.js` matters more: when there's no update to make, that script can be the first to run packages' code.

**Call:** leave

**Kind:** engineering

**Proposed:** Add no test of its own, because finding 9's fix closes the gap. Once one function makes every copy and checks it, the existing test covers that check for all callers. The comparison would still stop when a copy isn't closed off, as it does now.

If the user turns finding 9 down, make this a `fix`. Add the reviewer's test, and a matching one for `buildSiteAndFindPackagesOnIt`.

**Why:**
- After finding 9's fix, a caller can't leave the check out by accident, because the only function that makes a copy includes it.
- A second test would then break for the same reason as the first. The `test-writing` skill asks for each case to be covered or skipped with a reason, and this case would be covered.

This depends on finding 9, so decide the two together.

**Found while deciding:**
- The check that no test covers — `securityCheck/builtSite.js:15`
- The existing test — `securityCheck/siteChecks.test.js:72-77`
- The skill goes straight to `findPackagesOnSite.js` when there's no update but faults are left — `.claude/skills/security-check/SKILL.md:54`
- Trial in a copy outside the repo, 2026-12-26 — today, deleting the check from `builtSite.js` or `siteSources.js` fails no test. With finding 9's one function, deleting it fails the existing test
- `test-writing` skill — account for every case, and don't repeat what a test already covers — `.claude/skills/test-writing/SKILL.md`, steps 2a, 2b and 3
- Past call that a failed break-out check must stop everything, with a test. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-security-check.md`, entry 3
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`. The branch has no PR.

**Agent confidence:** 80 — this holds only if finding 9 is fixed as proposed. The user may still want a separate test, because this comparison decides what gets published.

**From:** test-reviewer, medium, confidence 50

**User's call:** auto-accepted

**Learned:** no
