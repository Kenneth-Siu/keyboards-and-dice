# claude/m04-security-check · 2026-12-26

Scope: uncommitted

## 1. Can the security check step be marked finished, when closing and replacing an earlier pull request has only been tried against local copies?

**Context:** Visitors never see this. An `x-` in front of a roadmap file's name means the step is finished, and it decides which step `vibe` takes next. The step builds a skill that updates packages with known security faults and opens a pull request. One criterion covers a pull request still open from an earlier week. The skill mustn't open a second one, must say so when the update would be the same, and must replace the old one when the update has changed.

**Before this change:** The step was `03-security-check.md`, unfinished, and there was no security check.

**What this change does:** It adds the skill and its scripts, renames the step to `x-03-security-check.md`, and fixes the links in steps 02 and 04.

**Issue:** The gap is real, but small.
- **Tried:** looking up and comparing the earlier pull request's files, against local copies.
- **Used for real by other work:** the `open-pr` skill, which opens the pull request.
- **Never run:** the comment on the old pull request, and the command that closes it.

If either failed, two pull requests with the same title would stay open and the owner would see both. Nothing would be published wrongly.

The roadmap rule says every criterion must be checked, so a strict reading holds the name back.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the `x-` and the links as they are, and write the gap down where a real run will be checked:
1. In `docs/roadmap/m04-secure-packages/06-weekly-schedule.md`, line 11, add the missing part to the list the first scheduled run reports on: "testing, opening and replacing a pull request, merging, the deploy and the notification". That line already says "not tried" is the answer for a part that wasn't needed.
2. In `x-03-security-check.md`, under "Additional information", add: "Commenting on an earlier pull request and closing it haven't been tried on GitHub. Finding it and comparing its files were tried against local copies."
3. Say the same in this pull request's description, under "Left for you", as something that doesn't hold up merging.

This needs no changelog entry, because no step is added, removed or re-scoped. Step 04 can then start, and the untested part stays listed in an unfinished step.

**Why:**
- Waiting for a real run could take weeks or months. `npm audit` finds no faults on this code today, so a run now has nothing to open, let alone replace.
- Until then, `vibe` would refuse step 04, which needs this step's work, though nothing is left to build here.
- Earlier steps were marked finished in the same position, with a note on what wasn't tried. The links step hadn't tried Cockatrice on Windows or macOS, and the bug-fixing step hadn't measured the menu with those systems' fonts.
- The strongest argument the other way is step 02. It kept its name until the owner confirmed one job on GitHub, then was renamed in its own pull request. That was a named **By hand** job the owner could do at once. This one has to wait for a new fault.
- Choosing between the rule's strict wording and those precedents is my judgement.

This goes with finding 2, whose fix uses the same comment and close commands in one more case. The same note covers both.

**Found while deciding:**
- Roadmap rule — a step is finished only when every criterion has been checked, and the name waits when some can only be checked on `main` — `docs/roadmap/CLAUDE.md:17`
- The criterion, with no **After merging** mark — `docs/roadmap/m04-secure-packages/x-03-security-check.md:14`
- Step 06 — the owner reads the first scheduled run's report, which says whether each part worked or was "not tried" — `docs/roadmap/m04-secure-packages/06-weekly-schedule.md:11`
- `vibe` skill, step 1 — stops when a step needs work from an unfinished one, even if only final checks are left — `.claude/skills/vibe/SKILL.md`
- `npm audit`, run on this branch's unchanged lock file, 2026-12-26 — no faults found
- Step 02, 2026-12-26 — kept its name for a **By hand** job, then renamed once the owner confirmed it — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/13, https://github.com/Kenneth-Siu/keyboards-and-dice/pull/15
- The skill's lookup command, run read-only on GitHub against closed pull requests with another title — it found the right one and its branch, so that query works
- `open-pr` already changes pull requests through the same address the close command uses, so closing will probably be allowed. I didn't try it — `.claude/skills/open-pr/SKILL.md`, step 7
- Past calls to keep the `x-` with something untried or still to come. All were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m03-fix-bugs.md`, entry 3; `2026-12-23-claude-m02-lighter-images.md`, entry 13; `2026-12-26-claude-m04-browser-tests.md`, entry 24
- Past call behind the rule, also auto-accepted — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 9
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the milestone's changelog entry, comments on PRs 12, 13 and 15. The branch has no pull request yet

**Agent confidence:** 64 — a strict reading of "every criterion has been checked" would keep the old name. If the owner allows one trial on a throwaway pull request, that would settle it.

**From:** docs-reviewer, high, confidence 20

**User's call:** auto-accepted

**Learned:** no

## 2. When there's no update to make any more, should the security check close its earlier pull request, or only tell the owner about it?

**Context:** Visitors never see this. The security check will run every week with nobody watching. It keeps at most one pull request open for the owner to merge, and a merge publishes the site.

**Before this change:** There was no security check, so no pull request of its own to go out of date.

**What this change does:** The skill plans an update first. If there's nothing to update, it skips straight past the search for its earlier pull request. It only looks for one when it has a new update to compare.

**Issue:** The finding is real. An earlier pull request can stay open, out of date, with the report saying nothing about it. The skill can end with no update in two different ways:
- **No faults are left.** For example, `main` was fixed another way, or the fault report was withdrawn. The old pull request has no purpose.
- **Faults are left, but this run couldn't fix them.** For example, the fixed version is now refused, or npm's registry failed partway through. `planUpdate.js` records an npm failure as a reason and carries on, so it can still print "There's no update to make". The old pull request might be fine, or might hold a version that's now refused.

The same gap appears in step 4, when leaving fixes out leaves no update. It also appears whenever the skill stops early, such as when a package's code looks wrong.

**Call:** fix

**Kind:** engineering

**Proposed:** Change `.claude/skills/security-check/SKILL.md` so the search always runs, and what happens next depends on whether faults are left:
1. **Step 2:** move the search for the earlier pull request above "If it says there's no update to make". Then say:
   - **No update, and no faults left:** if there's an earlier pull request, comment on it that `main` no longer needs the update, close it with the command in step 6, and go to step 7.
   - **No update, but faults are left:** leave the earlier pull request open, and skip to step 5.
   - **An update to make:** compare the files, as now.
2. **Step 7:** add one item to the second list: "**Earlier pull request:** if this run closed one, its link and why. If one is still open and this run didn't confirm it's right, its link, why not, and that it shouldn't be merged until the owner has looked at it." This also covers step 4 and the early stops.
3. **Step 7, first list:** "there was nothing to do" stays right when the only action was closing an old pull request, because the owner has nothing to do.

A run then never leaves its own pull request open without saying so. It closes one only when it knows nothing needs fixing. The owner can reopen a closed one.

**Why:**
- The step already lets the check close its own pull request when the update has changed. An update that has shrunk to nothing is the furthest case of that.
- The milestone is meant to take little of the owner's time, so tidying up a pointless pull request shouldn't fall to them.
- Closing in every case would be wrong. A passing npm failure could close a good fix.
- Only naming it in every case would repeat the same line every week until the owner closed it by hand.

The split between the two cases is my judgement: the step doesn't mention having no update. The finding 1 note covers this too, because it uses the same untried comment and close commands.

**Found while deciding:**
- The skill — skips to step 5 when there's no update, before the search — `.claude/skills/security-check/SKILL.md:43-45`. The same skip after leaving fixes out — line 95. The existing comment and close commands — line 113
- The criterion — no second pull request, say so when it's the same, replace it when the update has changed — `docs/roadmap/m04-secure-packages/x-03-security-check.md:14`
- The plan script — a failed npm command becomes a reason and the files are put back, so a run can end with faults left and no update — `securityCheck/planUpdate.js:80-88`, `:245`
- Milestone's purpose — security fixes tested and published with little of the owner's time — `docs/roadmap/README.md`, the M4 row
- Step 06 — the owner is notified only when something needs them — `docs/roadmap/m04-secure-packages/06-weekly-schedule.md`
- Changelog, 2026-12-26 — the owner wanted security updates that mostly look after themselves — `docs/roadmap/changelog/2026-12-26-secure-packages-planned.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (nothing on closing pull requests), PR 12's comments

**Agent confidence:** 78 — the step and the milestone's purpose point this way, but nothing covers having no update. If the owner would rather close pull requests themselves whenever no new one replaces them, the check should only name it.

**From:** correctness-reviewer and design-reviewer, medium, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 3. Should unit tests cover how the security check decides that an update broke something, and how it decides which packages are on the published site?

**Context:** Visitors never see this. The security check is a skill that updates packages with known security faults. Two of its scripts give answers the session acts on:
- `testUpdate.js` runs the site's checks on a copy with the update. When a check fails, it runs that check on `main` too, and says whether the update is to blame.
- `findPublishedPackages.js` says whether a faulty package's code is on the published site, or only used to build and test it.

**Before this change:** There was no security check.

**What this change does:** It adds both scripts, and `siteCopy.js`, which makes the copies they use. Each script runs as soon as it's loaded, so no test can load it. Only the code for lock files and pins has tests.

**Issue:** The finding is real. The mistakes that matter would be quiet:
- **Blame the wrong way round:** the skill says to carry on when a check "fails without the update too". So a harmful or broken update would end up in a pull request marked as not at fault.
- **Missing `--ignore-scripts`:** packages' install scripts would run in the session, next to its keys, before the closed-off copy is used.
- **Ignoring a failed probe:** the packages' code would run in a copy that isn't closed off.

Root isn't needed to test any of this. It all goes through `node:child_process`, which a test can stand in for.

**Call:** fix

**Kind:** engineering

**Proposed:**
1. Move the work out of the two commands into functions a test can load, as is already happening to `planUpdate.js`. For example, a new `siteChecks.js` could hold `CHECKS` and `findFailedChecks(workFolder)`, which returns each failed check and whether the update is to blame. The commands keep reading their arguments, printing and setting the exit code. They can print once the function returns, or the function can print as it goes.
2. Test that function with `node:child_process` mocked and a real temporary work folder. Don't mock `siteCopy.js`, because it's one of the repo's own modules. The cases are:
   - a check that fails on the update and passes on `main` is blamed on the update;
   - a check that fails on both isn't;
   - when the probe fails, it throws and runs no check;
   - `npm ci` is called with `--ignore-scripts`.
3. Do the same for `findPublishedPackages.js`, with a small made-up source map. A package in the map is found. One whose name only starts the same, such as `react` when only `react-dom` is there, isn't. A failed build throws, and doesn't answer "only used to build and test".
4. Leave the exit code untested. It's one line, the skill reads the printed words, and `checkLinks.js` has the same line with no test.

The security check would work exactly as it does now.

**Why:** The `test-writing` skill puts logic like this in unit tests and lists every "otherwise" branch as a case. It allows skipping a case only when a break is unlikely or harmless, and here it could be harmful. Checking the `npm ci` call is right because that option is the safety promise itself. Splitting a command from its logic is also how `checkLinks.js` and `linkedAddresses.js` already work.

Step 04 adds weight. It will let the security check merge and publish by itself "when every check passes", so this answer will soon decide what gets published.

I differ from the reviewer on one point. They suggested exporting only the blame decision, but on its own that's a single yes-or-no line. Testing the whole function through the mocked boundary covers the blame, the probe and `npm ci` together.

**Found while deciding:**
- The roadmap step — when a check fails, run it on `main` too, to see whether the update is to blame; install scripts are off — `docs/roadmap/m04-secure-packages/x-03-security-check.md`
- The skill — says to carry on when a check fails without the update too — `.claude/skills/security-check/SKILL.md`, step 4
- Step 04 — the check merges its own pull request when every check passes — `docs/roadmap/m04-secure-packages/04-merge-by-itself.md`
- `test-writing` skill — cover every branch in unit tests, mock only real boundaries and not the site's own modules, and check a call only when the call is the contract — `.claude/skills/test-writing/SKILL.md`, steps 2b, 2c and 3
- `code-design` skill, `no-split-for-tests` — mock the real boundary; moving out a function that does real work is fine — `.claude/skills/code-design/SKILL.md`
- The existing pattern — a thin command beside a tested module — `checkLinks.js`, `linkedAddresses.js`, `linkedAddresses.test.js`
- Trial in a copy outside the repo, 2026-12-26 — the four tests in point 2 passed without using root. All four failed after I reversed the blame, removed the probe and removed `--ignore-scripts`. I didn't try point 3
- Past call to move a rule out of a page and test it on its own. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m03-fix-bugs.md`, entry 5
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, git history (the scripts are new), comments on PRs 13 to 15 (none). The branch has no PR.

**Agent confidence:** 86 — the written test rules fit, and the other scripts are getting the same treatment. The user might think trying it by hand is enough for the published-site part, because that only affects the wording of a report.

**From:** test-reviewer, high, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 4. Should `npm test` check the closed-off copy and the probe that tries to break out of it, or is the probe before every run enough?

**Context:** Visitors never see this. The security check runs new packages' code in a closed-off copy, with no keys, no internet and no view of the rest of the machine. `runSealed.py` makes that copy. `tryToBreakOut.js` is the probe: it runs inside the copy first, and stops everything if it finds a way out.

**Before this change:** Neither file existed.

**What this change does:** It adds both. The probe checks for unexpected environment variables and folders, folders it can write to, running as root, another user's variables, and reaching the internet. No test runs either file.

**Issue:** It's partly real.
- **No tests in `npm test`:** true, but it matters less than it sounds. The probe is a real test, and it runs on the right machine before every use.
- **A promise the probe doesn't check:** this is a real gap. The step says nothing the packages start is left running, and that they can't reach the rest of the machine. Both depend on the copy having its own list of running programs (`--pid` in `runSealed.py`).

In a copy, I removed `--pid`. The probe still passed. The code inside could then see about 90 of the machine's programs, and a background process was still running after the command ended. With `--pid` in place, nothing was left running.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one check to the probe, and no test to `npm test`:

```js
...(canSeeOtherPrograms() ? ["it can see other programs"] : []),

function canSeeOtherPrograms() {
    const expectedIds = ["1", String(process.pid)];
    return readdirSync("/proc").some((name) => /^\d+$/.test(name) && !expectedIds.includes(name));
}
```

Inside the copy, only its first process and the probe itself should be running. If anything else shows up, the security check stops before it tests the update, as it does for the probe's other problems. While `runSealed.py` is right, nothing else changes.

**Why:** This covers the unguarded promise where it matters: on the machine that's about to run the packages' code, every time. Linux ends every program in such a group when its first process ends. So once the probe shows the copy has its own group, nothing can be left behind.

Both of the reviewer's tests do less for more:
- **Testing the probe where everything is open** would try to reach the internet, and the `test-writing` skill says tests never do. Splitting the probe up to avoid that is awkward, because it's passed into the copy as one piece of text.
- **A test that needs root** would be skipped on GitHub, and wherever else there's no root. It would only run in cloud sessions, where the probe already runs before each use.

The cost is that nothing automated notices if someone breaks the probe itself. I think that's acceptable: it's 68 lines that will rarely change, and it was tried by hand outside the copy, where it reported every problem. This is my judgement, not something the user has said.

**Found while deciding:**
- The roadmap step — the code runs with no keys, no GitHub and no internet, "and nothing it starts is left running" — `docs/roadmap/m04-secure-packages/x-03-security-check.md`, "Keeping harmful code out"
- Step 04 — its comparison runs "once everything in them has stopped", so this promise matters more once the check merges by itself — `docs/roadmap/m04-secure-packages/04-merge-by-itself.md`
- The option and the probe's current checks — `securityCheck/runSealed.py:60`, `securityCheck/tryToBreakOut.js:12-20`
- Trial outside the repo, 2026-12-26 — without `--pid`, the current probe passed and a background `sleep` was left running. With the new check, the probe stopped that version, and passed three times out of three on the real one. Removing `--net` instead was already caught
- Linux manual — when the first process of such a group ends, the kernel ends all the others — https://man7.org/linux/man-pages/man7/pid_namespaces.7.html
- `test-writing` skill — tests never fetch from another website, and a case can be skipped when the risk is low — `.claude/skills/test-writing/SKILL.md`, steps 2b and 2c
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (nothing on the closed-off copy), git history. The branch has no PR.

**Agent confidence:** 74 — the gap is proven and the fix is small. Leaving `npm test` alone is less certain: a user who wants every safety script covered would add a test that runs only in cloud sessions, starting a background process and checking that it's gone.

**From:** test-reviewer, high, confidence 40

**User's call:** auto-accepted

**Learned:** no

## 5. Should something check that the security check runs the same commands as "Checks" in the root `CLAUDE.md`, or is a sentence saying to change both enough?

**Context:** Visitors never see this. "Checks" in the root `CLAUDE.md` lists the commands to run before a push. The GitHub workflow runs the same checks in its own way.

**Before this change:** There were two copies, in `CLAUDE.md` and the workflow. A sentence in `CLAUDE.md` said to change them together.

**What this change does:** It adds a third copy, `CHECKS` in `securityCheck/testUpdate.js`, and extends the sentence to name that file.

**Issue:** The finding is real. If someone adds a check and forgets `CHECKS`, nothing fails: the security check says every check passed without running the new one. Today the workflow would still run it on the pull request, and the owner merges. Step 04 removes the owner's look, because the security check will then merge by itself "when every check passes".

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the lists where they are, and add one short test beside the tests in finding 3. It reads the code block under "Checks" in `CLAUDE.md`, and expects it to be `npm ci` followed by the commands in `CHECKS`, in order. `CHECKS` has to be in a file a test can load, which the move in finding 3 provides.

Keep the sentence in `CLAUDE.md`. A change to markdown alone has no checks to run, so the sentence tells the writer before GitHub does.

Don't add `npm run check`, and don't compare with the workflow. The checks and the security check would work as they do now. The only difference is that `npm test` fails when the two lists differ.

**Why:** The design rule `duplication-needs-a-contract` fits: a copy is fine where two sides can't share code, if a check fails when they differ. Markdown and a script are that kind of boundary.

The other two options don't work as well:
- **`npm run check`** would add a fourth copy. The security check has to run each command separately to say which one the update broke, so it would still need its own list.
- **Comparing with the workflow** would fail straight away. It builds the site once and runs the browser tests on those files, so its commands differ on purpose.

Accepting a second copy with only a sentence isn't a reason to accept this one. An earlier review left a repeated folder name alone because a mismatch would fail loudly. This one would pass quietly.

**Found while deciding:**
- The three lists — `CLAUDE.md`, "Checks"; `.github/workflows/check-and-deploy.yml`; `securityCheck/testUpdate.js:3-8`
- The roadmap step — the security check "runs every check under 'Checks' in the root `CLAUDE.md`", so that list is the one to match — `docs/roadmap/m04-secure-packages/x-03-security-check.md`, "Testing and reporting"
- Step 04 — merges by itself when every check passes — `docs/roadmap/m04-secure-packages/04-merge-by-itself.md`
- Step 05 — adds `npm run test:looks` under "Checks" as run by hand. It would go in the bullets below the code block, as `check-links` does, so this test wouldn't trip on it — `docs/roadmap/m04-secure-packages/05-compare-screenshots.md`
- `code-design` skill, `one-fact-one-home` and `duplication-needs-a-contract` — `.claude/skills/code-design/SKILL.md`
- Trial in a copy outside the repo, 2026-12-26 — the test passed on the current lists, and failed when I removed `npm test` from `CHECKS`. It's about four lines
- Past call to leave the repeated `build/client` path, because a mismatch fails clearly. Auto-accepted, so weak evidence — `.claude/decision-maker/archive/2026-12-26-claude-m04-browser-tests.md`, entry 23
- The commit that added the browser tests and last changed the workflow — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/83d3186
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, `docs/roadmap/backlog.md`, comments on PRs 13 to 15 (none). The branch has no PR.

**Agent confidence:** 78 — a written design rule asks for this check, and the test is tiny. The user may think a test that reads `CLAUDE.md` is odd, or that the sentence is enough, as it already is for the workflow.

**From:** design-reviewer, low, confidence 55

**User's call:** auto-accepted

**Learned:** no
