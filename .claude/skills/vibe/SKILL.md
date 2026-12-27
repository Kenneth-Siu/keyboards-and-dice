---
name: vibe
description: "Cloud sessions only. Takes a roadmap step all the way to a PR, ready for review. `/vibe simple` is for steps you'd let an agent take a stab at: it plans without stopping, takes the recommended answer to each open question, and follows the decision-maker's proposals on the review's unclear calls. `/vibe tricky` is for steps you want to steer: it presents the plan for approval and brings the review's unclear calls back to you. Both build the step, mark it done if nothing is left to check after merging, run review-changes and the checks, then hand over to open-pr for the PR. Stops with a findings report and no commit when research shows there's nothing in the code to do."
argument-hint: 'simple|tricky [roadmap step, e.g. m01/03 or lighter-images; empty for the next step]'
---

# Roadmap step to PR

The user wants a roadmap step taken from nothing to a pull request ready for review, in one of two modes:

- **Simple:** without stopping to ask them. Its unasked calls land on a branch for the user to check.
- **Tricky:** with the user approving the plan and deciding the review's unclear calls.

This skill runs only in a cloud session. Run `echo "$CLAUDE_CODE_REMOTE"` first. If it doesn't print `true`, stop at once. Tell the user that on their own machine they work with Claude bit by bit on `main` and ask for `review-changes` themselves, as the "Git" section of the root `CLAUDE.md` says.

## Step 1: Pick the mode, find the step and check where you are

The first word of `$ARGUMENTS` is the mode: `simple` or `tricky`. If it's neither, ask the user which with `AskUserQuestion`, describing each mode as above. The rest of `$ARGUMENTS` names the step.

The step is in [docs/roadmap/](../../../docs/roadmap/README.md): a path, a milestone and step number such as `m01/03`, or part of a step's file name such as `lighter-images`. If none is named, take the next step: the first file in the first `m` folder. If it matches no step, or more than one, list what you found and ask.

- If the step has a folder of smaller steps next to it, take the first unfinished file in that folder instead, and so on down. Say which step you took.
- If the step's name already starts with `x-`, it's finished. Stop and say so.
- Read the step and anything it links to. List its folder and read the steps around it, as [docs/roadmap/CLAUDE.md](../../../docs/roadmap/CLAUDE.md) says, so you know what came before and what later steps will build on it.

Stop here, without planning, if:

- the branch is `main`, or the working tree has changes. Don't switch branches, stash or discard anything: ask the user what to do.
- the step needs work from an earlier step that isn't finished yet. Name that step, and if only its final checks are left, list them.

An open question in the step isn't a reason to stop: the plan deals with it.

If the step's work is already on `main` and only **After merging** criteria or **By hand** jobs are left, there's nothing to plan or build. Finish it instead, in either mode:

- Check each one you can from here, such as by opening the live pages. Never count one as passed because it's likely.
- If any fails, or can't be checked from here, change nothing. Report what passed, what failed, and what the user needs to do or confirm. If they then confirm the rest, carry on.
- Once all are checked, mark the step done as Step 3 says. Skip Steps 4 to 6, since only names and links changed, then open the pull request and report as Steps 7 and 8 say.

## Step 2: Research it, then plan it

Research the step first, without changing any files. If there's nothing to do, stop here, with no plan and no commit: the code already does what the step asks, or an earlier step already covered it. Something the code doesn't have yet is something to build, not a reason to stop. A step whose work is a decision or a document, rather than code, still has work to do. Report what you checked and what you found, with file links, so the user can mark the step done or rewrite it. Don't plan a change just so there's something to show.

Otherwise, write the plan with the `write-plan` skill.

- **Simple:** don't use plan mode, which would wait for the user to approve the plan. Where `write-plan` says to ask about open questions, including the ones under the step's "Open questions" heading, take the recommended option instead and say so in Decisions. Show the plan in chat, so the user can read it and stop you, and go straight on.
- **Tricky:** enter plan mode. Treat the questions under the step's "Open questions" heading like any other open question: `write-plan` says when to ask the user. Then present the plan for approval, and wait for it.

## Step 3: Build it and update the step

Build the plan. Then update the step as [docs/roadmap/CLAUDE.md](../../../docs/roadmap/CLAUDE.md) says:

- Mark it done if "Marking work done" there allows it. If some criteria can only be checked after merging, leave its name alone. If that finishes a milestone, don't plan the next one in this run: say in the report that it needs planning.
- In the step, replace each open question the work answered with its answer.
- If the plan itself changed, add an entry as a new file in `docs/roadmap/changelog/`, as the roadmap rules say. Answering an open question counts.

**Simple:** for each open question you answered by taking the recommendation, say so in the step and in the changelog entry, so the user can find the calls they didn't make.

Don't commit yet.

## Step 4: Review it

Invoke `review-changes` on the `uncommitted` scope. Tell it this skill runs the full checks afterwards.

- **Simple:** answer none of its questions. Hold back its report: Step 8 gives it once the calls are settled.
- **Tricky:** hold back its report too, and don't wait for the user's answers yet. Step 8 gives the report and acts on their answers.

## Step 5: Settle the review's calls (simple only)

Don't wait for the user on the review's ❓ calls. Carry out every one the way the decision-maker proposed, as `review-changes` does for calls the user agreed with. Set each one's `User's call` in the archive to `auto-accepted`, never `agreed`, since the user hasn't seen it. Commit that as "Committing the memory" in `.claude/decision-maker/README.md` says.

If the review came back with unclear findings but no proposals, don't settle them yourself: leave them and list them in the report.

## Step 6: Run the checks

Run the checks "Checks" in the root `CLAUDE.md` gives, and the browser tests it says to run. Fix what they find, and run them again until they all pass: a fix for one can break another. If a check can't run at all, say so in the report and never call it passed. If you can't get a browser test the step added or changed to pass, do what "If a browser test keeps failing" in the `open-pr` skill says instead of Step 7. Then give Step 8's report, with the failing test first.

## Step 7: Open the PR

Invoke the `open-pr` skill with the argument `skip-review`, so it doesn't run the review and the checks again. It commits, checks for secrets and private details, pushes the session's branch, opens the PR and watches it for the user's comments. Tell it:

- the step's file, and whether the work finishes it or some criteria wait until after merging;
- the plan's Decisions, and in simple mode which open questions you settled by taking the recommendation;
- each check from Step 6 and its result;
- the review's calls: in simple mode, what Step 5 did with each and any left for the user; in tricky mode, that every ❓ call is still open, waiting for the user.

If `open-pr` stops, such as on a push that fails, stop too and say why.

## Step 8: Report

Start with what happened: the step you took, the commit, and the pull request's link, with the sections `open-pr` reported. If Step 3 finished a milestone, say the next one needs planning.

**Simple:** then give `review-changes`' report. Show the calls Step 5 carried out in the review widget as findings, each saying what was done, rather than as calls: the widget asks the user to decide every call it shows. Add these lists before the Review section:

- **Plan decisions:** each open question the plan settled by taking the recommendation, in one line each.
- **Calls followed without asking:** each ❓ call by number and title, and what was done (fixed, left or dropped), with ❗️ before each call on a Critical or High finding. Say the user can still overrule any of them.
- **Left for you:** any unclear finding Step 5 couldn't settle because it had no proposal. Leave the list out if it's empty.

When the user overrules a call or answers one left for them, record it and act on it as `review-changes` says under "Record the user's calls" and "Act on the answers". Then run Step 6's checks, commit and push again as `open-pr` says in its step 7.

**Tricky:** then give `review-changes`' report, with its ❓ calls for the user to decide. When they answer, record and act on the answers as `review-changes` says under "Record the user's calls" and "Act on the answers". Then run Step 6's checks, commit and push again as `open-pr` says in its step 7, and update the PR's "Left for you" section. Finish by listing any calls still open, by number and title, or say none are.

## Rules

- Never switch branches, reset, stash or discard changes in a checkout that has work in it.
- **Tricky:** until the user approves the plan, change no files and make no commits.
- **Simple:** besides the stops each step names, stop and ask only when something blocks the work, such as a failing check you can't fix or a push that fails. Not to confirm a plan, a commit, a push or the pull request.
