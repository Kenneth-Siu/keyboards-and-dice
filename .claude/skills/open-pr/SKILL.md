---
name: open-pr
description: >-
  Cloud sessions only. Takes the session's finished branch to a PR into main,
  ready for review, and watches it for the user's comments. It asks everything
  up front, opens the PR early so the user can look while the review runs, runs
  review-changes and the checks, then pushes the fixes, writes the description
  from the net diff and reports the calls left for the user. `/open-pr skip-review` is for a calling skill that has already
  done its own review and checks: it only commits, pushes and opens the PR. Use
  once the branch does what was asked, and whenever the user says "open pr",
  "push pr", "raise pr", "create pr" or otherwise wants the branch pushed
  for review.
argument-hint: '[skip-review — the caller already did its own review and checks]'
---

# Open a PR

This skill takes a cloud session's branch from "it does what was asked" to a reviewed pull request into `main`, ready for review.

Run `echo "$CLAUDE_CODE_REMOTE"` first. If it doesn't print `true`, stop at once. Tell the user that on their own machine, work goes straight to `main` with no pull request, as the "Git" section of the root `CLAUDE.md` says.

Run `git branch --show-current`. If it prints `main`, stop: the work belongs on the branch the session started on. Ask the user what to do, and don't switch branches yourself.

## How to run it

- **Start with a task list.** Make one item per numbered step below, in order. Finish each step before starting the next.
- **Run every step.** Skip a step only when its own text says to, or when the user has asked you in this conversation to skip it. A small diff or your own sense that a step isn't needed are never reasons. The report lists every skipped step with its reason.
- **`skip-review` mode.** When the arguments say `skip-review`, a calling skill, such as `vibe`, has already run `review-changes` and the checks on the code as it stands. Skip steps 3, 4 and 5, so they don't run twice, and take their results from the caller's work in this conversation. If this run changes code after all, such as when step 1's merge resolves a conflict, run step 5's checks again.
- **`security-check` calls it that way too.** That skill reads the packages' code instead of running `review-changes`, and tests it in a closed-off copy. Never run step 5's checks for it, because they'd run code from updated packages next to the session's keys. If step 1 finds conflicts with `main`, stop and go back to `security-check`.
- **Ask everything in step 1.** After step 1, the run doesn't stop for the user until the report. If a later step seems to need an answer, take the default step 1 gives, and say so in the report.

## 1. Ask everything, then get the branch ready

### The questions

Skip the questions in `skip-review` mode: every change in the working tree is the caller's work, so it all belongs.

Otherwise, ask each question below that applies in one `AskUserQuestion` call. Leave out any the conversation has already answered.

- **Uncommitted changes**, if `git status --porcelain` lists any: do they belong in this PR? Default: yes, since they're almost always this session's work.
- **Roadmap step**, when the conversation and the branch don't make it clear: which step in [docs/roadmap/](../../../docs/roadmap/README.md) is this work for, if any, and does it finish the step? Default: none.

If nobody answers, take the defaults and say so in the report.

### Act on the answers

- **Changes to include:** commit them, with a message that follows the root `CLAUDE.md`'s "Git" section and ends with the attribution lines the session gives for commits.
- **Changes to leave out:** stash them, untracked files too, with a name no other session would use, such as `open-pr <branch> <date>`. Step 8 puts them back.
- **The roadmap step:** if the work finishes it and its name doesn't start with `x-` yet, follow "Marking work done" in [docs/roadmap/CLAUDE.md](../../../docs/roadmap/CLAUDE.md), and commit any change. A step with criteria that can only be checked after merging keeps its name for now.
- **Conflicts with `main`:** run `git fetch origin main`. If `git merge-tree --write-tree HEAD origin/main` reports conflicts, merge `origin/main` now and resolve them. Ask the user only if a conflict needs a product choice. If there are no conflicts, don't merge: the PR can merge as it is, and the diff stays small.

## 2. Check for secrets and private details

This repo is public, so anything pushed can be read by anyone, and can't be taken back.

Search every commit not yet on `main`, not only the net diff, since a key a later commit removed is still in the history:

```bash
git log -p --cc origin/main..HEAD | grep -niE '^\+.*(PRIVATE KEY|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_|sk-[A-Za-z0-9_-]{20,}|xox[abprs]-|AIza[0-9A-Za-z_-]{30,}|(api[_-]?key|secret|password|token)[^[:alnum:]]?\s*[:=]\s*\S{8,})'
git log --cc --name-only --format= origin/main..HEAD | sort -u | grep -iE '(^|/)(\.env[^/]*|[^/]*\.(pem|key|p12|pfx)|id_rsa|id_ed25519)$'
```

Check each match yourself: most will be code, such as a `const token = ...` line. A real credential means:

- **In a commit already on GitHub:** the key is already out. Tell the user to revoke it. Don't rewrite pushed history.
- **Only in commits not pushed yet:** take it out of those commits before any push. For the last commit, fix the file and run `git commit --amend`. Otherwise, run `git reset --soft` to the last pushed commit and commit again.

Then read the diff and the commit messages for private details, as "This repo is public" in the root `CLAUDE.md` says. Take any out in the same way.

Until a real credential or private detail is out of the unpushed commits, skip step 3 and don't push. If you can't take it out, end the run there and tell the user why.

## 3. Open the PR early

Skip this in `skip-review` mode: the final push comes straight after.

The review takes a while, so push now and open the PR, so the user can read the diff while it runs.

1. If the branch added or changed any browser tests, run them as "Checks" in the root `CLAUDE.md` says, and fix and commit until they pass. If that made any commits, run step 2 again before you push. If you can't get one to pass, go to "If a browser test keeps failing" below.
2. Push the branch with `git push -u origin <branch>`.
3. Find the branch's open PR with `gh api "repos/{owner}/{repo}/pulls?head={owner}:<branch>&state=open"`. If it has one and it's a draft, mark it ready for review with `gh api -X POST repos/{owner}/{repo}/pulls/<number>/ccr/ready_for_review`. Leave it as it is otherwise, and go to 5.
4. Otherwise, open the PR. Write a body of a one-line summary, then "Claude is still reviewing this, and will replace this description when it's done." Save it in a temporary file outside the repo, such as `"$(mktemp -d)/body.md"`, and run `gh api repos/{owner}/{repo}/pulls -f title='<title>' -f head='<branch>' -f base=main -F body=@<file>`. The title follows the root `CLAUDE.md`'s "Git" section.
5. Watch the PR with `subscribe_pr_activity`, so the user's comments on it reach this session while the run goes on. For each comment, act on it, then reply on its thread with what you did, or why you did nothing. Resolve each thread you addressed with `gh api -X POST repos/{owner}/{repo}/pulls/<number>/ccr/comments/<comment id>/resolve`.

Tell the user the PR's link in one line. If the push or opening the PR fails, say so and go on: step 7 tries again.

## 4. Review it

Skip this in `skip-review` mode.

Invoke `review-changes` on the `branch` scope, with base `origin/main`. Tell it:

- what the conversation says was asked, and the roadmap step it's for, if any;
- that this skill runs the full checks afterwards.

Don't ask about its ❓ calls or show its report yet: they go in step 8's report. Commit its fixes.

## 5. Run the checks

Skip this in `skip-review` mode, unless this run has changed code since the caller's checks.

Run the checks "Checks" in the root `CLAUDE.md` gives, from the repo root, and the browser tests it says to run. Run them even if the review changed nothing: it only checks its own fixes.

Fix each failure, and run the checks again until they all pass: a fix for one can break another. Commit the fixes, and anything else the checks changed. If a check can't run at all, say so in the description and the report, and never call it passed. If you can't get a browser test the branch added or changed to pass, go to "If a browser test keeps failing" below, instead of steps 6 to 8.

## 6. Write the description

Describe the net diff, `git diff origin/main...HEAD`, not the journey. Write it in plain English: short common words, sentences under 25 words. Use these headings, and leave out any with nothing under it:

- **What changed:** what the branch does, from a visitor's point of view where it can be, then any technical changes.
- **Roadmap step:** a link to the step file the work is for, as a full URL on the branch, such as `https://github.com/{owner}/{repo}/blob/<branch>/docs/roadmap/<milestone>/<step file>`, and whether this finishes it. Relative links don't work in a PR body.
- **Decisions:** the plan's Decisions, when the conversation has a plan, in one line each. Mark each open question the plan settled without asking the user.
- **Checks:** each check from step 5, or the caller's checks, and its result. Name any check that couldn't run, and why.
- **Left for you:** the step's **By hand** jobs, in order, saying which come before merging and which after; the step's **After merging** criteria, still to be checked; the review's ❓ calls that are still open, by number and title, anything the work didn't do, and a milestone that now needs planning.

End it with the attribution lines the session gives for pull requests, if it gives any.

## 7. Push and update the PR

1. Run step 2 again, since the branch has changed. Check any match step 2 didn't already clear, the same way, and take a real credential or private detail out of the unpushed commits before you push.
2. Push the branch with `git push -u origin <branch>`.
3. Save the description in a temporary file outside the repo. Passing it on the command line would let the shell run anything in backticks inside it.
4. If the branch has an open PR, replace its body, and its title if it changed: `gh api -X PATCH repos/{owner}/{repo}/pulls/<number> -f title='<title>' -F body=@<file>`. If it's a draft, mark it ready for review as step 3 says.
5. Otherwise, open the PR with `gh api repos/{owner}/{repo}/pulls -f title='<title>' -f head='<branch>' -f base=main -F body=@<file>`.
6. If step 3 didn't watch the PR, watch it now, as step 3 says.

If the push or `gh api` fails, show the error and put back step 1's stash. If opening the PR fails, tell the user they can open it from claude.ai/code. End the run there, without the report.

## 8. Report

If step 1 stashed changes, put them back. Find the entry by its name in `git stash list`, since other stashes move the `stash@{n}` numbers, and never run a bare `git stash pop`. If it won't apply cleanly, leave it and tell the user its name.

Then write the report with only these sections, in this order. Leave out each section with nothing in it.

1. **PR:** the link.
2. **Skipped:** each step that didn't run, with its reason, and each default taken because nobody answered.
3. **Fixed:** one line each for what step 2 and the checks found and you fixed. The review's fixes appear in its report.
4. **By hand and after merging:** the step's **By hand** jobs, in order, saying which come before merging and which after, then its **After merging** criteria.
5. **Checks:** each check whose result is out of the ordinary, such as one that couldn't run or that a known cause makes fail, with why.
6. **Review:** step 4's report, shown the way `review-changes` says under "Write the report". It comes last, since its widget ends the message.

In `skip-review` mode, give only the first five sections, then go back to the calling skill: it writes the rest of the report.

When the user replies about the review's calls and findings:

1. Carry out their answers, as `review-changes` says under "Record the user's calls" and "Act on the answers".
2. Run step 5's checks on what changed, commit, and push again as step 7 says.
3. Update the description's "Left for you" so it lists only the calls still open.
4. Say in one line which calls and disputed findings are still open, by number and title, or that none are.

## If a browser test keeps failing

Steps 3 and 5 lead here when a browser test that the branch added or changed can't be made to pass. Save the work, and make sure it can't be taken for finished:

1. Commit the work so far. Run step 2 on it, then push the branch, so the work isn't lost with the session's machine. If step 2 finds something you can't take out, don't push.
2. If the branch has an open PR, turn it into a draft with `gh api -X POST repos/{owner}/{repo}/pulls/<number>/ccr/convert_to_draft`. Put "Not finished: the browser test '<name>' still fails. Claude stopped here." at the top of its description, in place of any line that says Claude is still reviewing. If either fails, tell the user the PR still looks finished. If there's no PR, don't open one.
3. Put back step 1's stash, as step 8 says.
4. End the run by telling the user which test fails, what it says, what you tried and whether the work was pushed. If step 4 ran, give the review's report last. In `skip-review` mode, go back to the calling skill instead, and let it report.
