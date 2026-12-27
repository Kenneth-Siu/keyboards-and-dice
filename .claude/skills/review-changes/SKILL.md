---
name: review-changes
description: "Use when the user asks to review, check, audit, or critique code changes — uncommitted, staged, or branch commits. Runs correctness, design, clarity, and test reviewers in parallel, plus a docs reviewer, and sends the findings that aren't clear-cut to decision-maker agents. Triggers on phrases like 'review my changes', 'review this branch', 'review the diff', 'check my code', 'what do you think of my code', 'audit these changes', 'is this ready to merge', or any request for a multi-angle code review — even when 'review' isn't named explicitly. Fixes the clear-cut findings itself, and leaves the rest for the user."
---

# Review Changes

Review a set of code changes from several angles at once, and turn what the reviewers find into one report:

1. Work out what to review (Section 1).
2. Run the reviewer agents in parallel (Section 2).
3. Merge and triage their findings (Section 3).
4. Send the findings that aren't clear-cut to decision-maker agents, which propose the call the user would make (Section 4).
5. Fix the clear-cut findings, and the calls it accepts (Section 5).
6. Write the report (Section 6), then carry out the user's answers (Section 7).

**Write the report for people, in plain English.** [output-template.md](output-template.md) says how: each finding and call opens at the highest level that's true for it, with the code details folded underneath.

**Work quietly until the report is ready.** Don't tell the user when each reviewer agent finishes, when you hand findings to the decision-makers, when their calls come back, or when you archive them. Say nothing between starting the review and showing the report, unless you need their input or something has gone wrong. If they ask how it's going, say which agents are still running.

While any reviewer or decision-maker is still running, a new turn can start from an agent's completion notification or from an app note asking for visible output, such as "the user hasn't heard from you in a while". Neither comes from the user, so don't answer either. If a calling skill gave you work to do meanwhile, finish that first, and come back to the review only when it's done. Otherwise end the turn straight away with no text at all: no "waiting for the others", no note of who's done or still running, and no `wrap_up` or task-list update.

---

## Section 1 — Determine scope

### Check for a cloud session

Run `echo "$CLAUDE_CODE_REMOTE"` once. If it prints `true`, this is a Claude Code cloud session. Do what the `gh pr` commands below would through `gh api` there. For example, `gh api "repos/{owner}/{repo}/pulls?head={owner}:<branch>&state=open"` finds the branch's open PR, with its `base.ref` and `user.login`.

### Find the base

The base is the branch the changes will merge into, so the diff shows only this branch's own work. Write it as a remote ref, such as `origin/main`, so a stale local branch doesn't change the diff. Use the base another skill passed you. Otherwise it's usually the default branch, `origin/main`, but check whether the branch sits on top of another one first:

- its open PR's base (`gh pr view --json baseRefName`);
- another open PR's branch it was built on, with no PR of its own yet. `gh pr list --state open` and `git merge-base --is-ancestor` show this. If several match, take the nearest, with the fewest commits up to `HEAD`.

If it's still unclear, ask the user.

On the owner's own machine, work is committed straight to `main` (see `CLAUDE.md`). There, a general "review my code" usually means the uncommitted changes, or commits on `main` not yet pushed (`origin/main..HEAD`).

### Pick the scope

The skill supports two scopes:

- **`uncommitted`** — working tree plus staged edits
- **`branch`** — commits in the current branch that haven't been merged into the base

1. **User specified explicitly** — phrases like "review my uncommitted changes", "review this branch", "review my last 3 commits", "review the diff against main". Use what they said.
2. **User said something general** — "review my code", "review my changes". Run both probes:
   - `git status --porcelain -- . ':(exclude).claude/decision-maker/archive'` — non-empty means uncommitted changes exist
   - `git log --oneline <base>..HEAD -- . ':(exclude).claude/decision-maker/archive'` — non-empty means commits ahead of the base
   - If only one is non-empty → use it. If both → ask the user which, or whether to review both.
3. **No git repo or empty scope** — if `git status` fails, say "not a git repo" and stop. If both probes are empty, say "nothing to review" and stop. Don't spawn agents on nothing.

### Capture scope as exact git commands

Work these out once. You pass them to every agent.

Every command ends with the pathspec `-- . ':(exclude).claude/decision-maker/archive'`, written `<paths>` below. The archive is the decision-maker's record of earlier reviews on this branch, not part of the change.

| Scope         | Diff command                          | File list command                                   |
| ------------- | ------------------------------------- | --------------------------------------------------- |
| `uncommitted` | the command below                     | `git status --porcelain <paths>`                    |
| `branch`      | `git diff <fork_point>..HEAD <paths>` | `git diff --name-status <fork_point>..HEAD <paths>` |

The uncommitted diff command is `git diff HEAD` plus every file git doesn't track yet, shown as a new file, since `git diff HEAD` leaves those out:

```bash
git diff HEAD -- . ':(exclude).claude/decision-maker/archive'; git ls-files -z --others --exclude-standard -- . ':(exclude).claude/decision-maker/archive' | while IFS= read -r -d '' untracked_file; do git diff --no-index /dev/null "$untracked_file"; done
```

For `branch` scope, compute `<fork_point>` with `git merge-base HEAD <base>` and substitute the SHA into the commands above.

### Read from a frozen copy

Agents read the files on disk, so a file you edit while they run shows them half your fix and half the code they were asked about. Give them a frozen copy when you'll edit while they read: when a calling skill asks for one for the reviewers, and for the decision-makers, since Section 5 starts fixing while they read (Section 4). A copy of `HEAD` leaves out uncommitted changes, so make one only on a clean working tree. Otherwise give the agents the repo itself, and don't edit until they're back.

- Make it outside the repo: `copy="$(mktemp -d)/review-copy" && git worktree add --detach "$copy" HEAD && echo "$copy"`.
- Pass it as the agents' Repo, with the diff and file list commands written as `git -C <copy> ...`.
- Paths the agents give under the copy mean the same paths in the repo: fix, report and archive with those.
- Remove it with `git worktree remove <copy>` as soon as its agents are back, before you fix anything they found, or when the review stops. Leave out `--force`, so an edit made in the copy by mistake fails the removal instead of vanishing.

---

## Section 2 — Spawn agents in parallel

In a **single message with one Agent tool call per reviewer**, spawn `correctness-reviewer`, `design-reviewer`, `clarity-reviewer`, and `test-reviewer`.

Also spawn `docs-reviewer` in the same message, on every review. A code change can make docs wrong too: it can finish a roadmap step, or rename a file a doc names.

Run agents in the background (the default) and wait for every completion notification. Start consolidating only once the last agent has finished.

Each agent prompt is this block, with the first four lines filled in:

````
Repo: <absolute path to the repo, or to its frozen copy>
Diff command: <the diff command from the table above>
File list command: <the file list command from the table above>
Task: <what the change was asked to do: the roadmap step's path and what it asks for, and anything the user said that changes it, or "unknown">

Read the Repo's files by absolute path, since you may start in a different folder. Run the diff and file list commands as given. If either is missing, say so and stop. `Task: unknown` means skip every check that depends on the task, rather than guessing what was asked.

Review only what the diff adds or changes, and read the surrounding code to judge it. Your charter is where to look hardest, not a limit. Report any other real problem you notice too, even one another reviewer would usually catch: review-changes merges duplicates, and a missed issue costs more than a repeated one. Always report a critical security issue you come across, even on unchanged lines, and say "pre-existing" in its Issue.

Report every finding at its honest severity and confidence. Don't filter by either: review-changes triages, so a finding you leave out is lost. Never score low instead of reading: if reading would settle it, read, then score. If checking runs out, report at an honest low score and say why. Never raise a score to make a finding count.

Return each finding in this shape:

```
**[SEVERITY] <Title>**
File: path/to/file:line (list every location for a merged finding)
Issue: <what goes wrong>
Fix: <the change to make. For duplicated or reinvented code, name the existing code>
Confidence: <0–100>
```

Merge repeats of one problem into one finding. Below 75 confidence, name in Issue the judgement call or the fact the code couldn't settle.

Issue and Fix take as many sentences as they need. review-changes rewrites every finding for the user, so write for it: complete rather than short. Give everything relevant to the finding, and leave out hedging, repetition and side points. Issue says what goes wrong in the code, and what a user would notice, if anything, and on which page. review-changes uses that to decide how to describe the finding, and only you have traced the code path to know it.

The findings list is your whole output. review-changes merges several reviewers' findings into one report, so leave out summaries, tables and approve or block advice. If you found nothing, say "No findings."
````

Work out the task from the conversation, the PR title and description, or the commits. Most work follows a step in `docs/roadmap/`: find that step's file, read it, and pass its path and what matters in it. Write "unknown" if nothing says what was asked.

---

## Section 3 — Consolidate

Once all the agents return, merge their findings into one list.

### Triage by severity and confidence

Severity is the cost if a finding is real. Confidence is how sure the reviewer is that it's real. Route every finding through this table:

|                     | Confidence ≥ 75 | 50–74              | Below 50           |
| ------------------- | --------------- | ------------------ | ------------------ |
| **Critical / High** | Main findings   | Needs a human look | Needs a human look |
| **Medium**          | Main findings   | Needs a human look | Drop               |
| **Low**             | Nitpicks        | Nitpicks           | Drop               |

Critical and High have no confidence floor on purpose: a suppressed maybe-Critical is worse than a reported one.

### De-duplicate

Expect duplicates: each reviewer also reports problems outside its charter. When two agents report the same issue (e.g. both flag a critical hardcoded key), merge them into one entry, keep the higher confidence score, and attribute it to the reviewer that owns that kind of finding:

- Architecture, duplication, performance, breaks of the root `CLAUDE.md`'s rules, other code that does the same job and needs the same fix, guards on values that are always there, and code for requirements nobody stated → `design-reviewer`
- Bugs, logic, `??` defaults that hide a bug, races, and security issues, such as text from the address bar used unsafely and secrets in code → `correctness-reviewer`
- Names, function structure, code comments and doc comments, test names, dead code and leftover noise → `clarity-reviewer`
- Every doc finding: lines the diff adds or changes in a README, a `CLAUDE.md`, or a file under `docs/` or `.claude/`; docs the change makes wrong; notes a change needs that no doc records; roadmap step names that don't show what's finished; private details that shouldn't be in a public repo; and names in docs, skills or agents that don't exist → `docs-reviewer`
- Whether tests check the right behaviour, and test coverage → `test-reviewer`

### Group by severity

Main findings run Critical → High → Medium. Lows go in the nitpicks.

Don't downgrade clarity findings for being "just style" — unclear names, noisy comments, and hard-to-read functions cost real reading time. Keep every finding at the severity its reviewer gave it. Your job is routing, not re-scoring.

---

## Section 4 — Decide the issues that aren't clear-cut

Run this for every finding that isn't clear-cut, whatever its severity, and before writing the report. That holds even when a hook or another skill asks only for the clear-cut fixes: leaving a finding unfixed doesn't replace deciding it.

The decision-maker's memory is in `.claude/decision-maker/`, and its `README.md` describes it. This skill writes the archive and `context.md` there. Only tuning writes `principles.md` and `tuning-log.md`.

### Which findings go

A finding is clear-cut when both of these are true:

1. **It's a real issue.** The code shows it's wrong, not just that it could be different.
2. **There's only one way forward.** Nothing about it needs a decision from the user: not whether to fix it, and not how.

Send the decision-maker everything the triage table routes to "Needs a human look". Also send any main finding or nitpick that isn't clear-cut, such as one where:

- there's more than one reasonable fix, or the finding offers more than one;
- the fix says what to change but leaves where or how open, such as "move these types to a shared module";
- the reviewer calls it a judgement call, or says it may be intended;
- the fix changes what users see.

Low severity doesn't make a finding clear-cut. When unsure, send it: a wasted agent run costs less than a guess the user has to catch.

Leave clear-cut findings where they are. Findings you send move out of the main findings or nitpicks and into the ❓ section of the report.

### Split the findings into groups

If no findings go, skip to Section 5.

Each group goes to its own `decision-maker`, and they all run at once. A short list lets each agent research every finding properly.

Aim for 3 or 4 findings per group. A group can grow as large as it needs to keep linked findings together. There's no cap on the number of groups. Build the groups in this order:

1. **Keep linked findings in one group.** Findings are linked when one names the other, when they point at the same lines or function, or when fixing one changes or rules out the fix for the other. Two agents deciding linked findings apart can make calls that clash, and neither would know.
2. **Then group findings in the same file or feature folder.** They tend to need the same history, docs and roadmap steps, so one agent finds those once.
3. **Don't group by reviewer.** A correctness finding and a design finding about the same function are often linked.
4. **Then even out the sizes.** Merging findings from different areas is fine.

### Spawn the decision-makers

Spawn every group's `decision-maker` in one message, so they run in parallel. Give them a frozen copy (Section 1), so Section 5 can start on the clear-cut findings while they work. Each prompt is:

```
Repo: <absolute path to the repo, or to its frozen copy>
Branch: <branch>
Scope: <uncommitted | branch>
Diff command: <the diff command from Section 1>

Finding <its number in the report>, as the reviewer wrote it:
<the raw finding, verbatim>
Why it isn't clear-cut: <the open question, in one line>

[Repeat for each finding in this group.]
```

### Sort the calls

Once every decision-maker is back, put their calls into one list in finding-number order. Read each call's `**Call:**`, `**Kind:**` and `**Confidence:**` fields, and the severity its reviewer gave the finding.

Check each call against these in order, and put it in the first group it fits:

1. **Accepted:** an `engineering` call to `fix`, with confidence 90 or above, on a finding that isn't Critical or High. The finding becomes an ordinary finding, with the decision-maker's proposal as its fix. Put it back in the main findings or the nitpicks at the severity its reviewer gave it. Section 5 fixes it with the clear-cut ones.
2. **Needs your call:** every call not labelled `engineering`, and every call on a Critical or High finding, whatever its confidence. A call with no `Kind`, or a `Kind` that is neither label, lands here.
3. **Engineering calls:** the `engineering` calls left after the first two checks. That includes the 90+ calls to `leave` or `drop`.

The report shows the last two groups in the ❓ section (Section 6).

### Archive the calls

Before you show the report, write to the memory in `.claude/decision-maker/`:

1. Write the run's archive file in `archive/`, in the format the README gives. Write one entry per call and fill every field the README lists, copying each from the decision-makers' output. Set `User's call` to `auto-accepted` for the calls Section 4 accepted, and `pending` for every call in the ❓ section.
2. Merge every decision-maker's "New context" lines into `context.md`. Two agents can report the same fact: add it once. Follow the README's "Principles and context" for how to add and update facts, and its "This repo is public" for what to leave out.
3. Commit the files you wrote, on their own, as the README's "Committing the memory" says.

---

## Section 5 — Fix the clear-cut findings

Start on the clear-cut findings as soon as the decision-makers are spawned, if they're reading a frozen copy, or straight after Section 3 if no findings went to them. If they're reading the repo itself, wait until they're all back. Fix the calls Section 4 accepts once they're back.

### What to fix

Every finding left in the main findings (🔴 🟠 🟡) after Section 4, and every nitpick.

### How to fix

- Before the first edit, note whether `git status --porcelain` is already non-empty. The report must say so, since your fixes mix in with those changes.
- Invoke `code-clarity` before editing code, and `test-writing` before writing or changing tests.
- Make the change the finding's fix describes, and nothing more. No refactoring of nearby code.
- A test coverage finding is fixed by writing the missing test.
- When a finding says some code isn't needed, such as a guard for something that can't happen or a parameter nobody passes, delete it, then search for anything that still uses it and run the checks. If nothing does and they pass, the deletion is safe. Otherwise, undo the deletion and mark the finding "Not fixed".
- Work through the findings one file at a time, so you read each file once.
- Don't commit, so the user can read the fixes as one diff.

### When a fix turns out not to be clear-cut

Stop on that finding, undo your edit for it, and carry on with the rest:

- **The code doesn't match what the finding describes, or the fix breaks a check or a test and the cause isn't obvious** — mark it "Not fixed" and give the reason in one line.
- **Fixing it needs a choice the finding didn't make** — set it aside.

Once the other fixes are in, and the first batch's accepted calls are fixed, group the findings you set aside and send them to decision-makers, as Section 4 does. By then the copy is gone and you've stopped editing, so give them the repo itself and Section 1's own commands. Sort their calls the same way, fix the accepted ones, and add every call to this run's archive file. Put the rest in the ❓ section.

### Check the fixes

When every fix is in, run the checks "Checks" in the root `CLAUDE.md` gives, from the repo root. Also run any browser test a fix added or changed, as "Checks" says how. If one can't run, say so, and never call it passed. If no test covers the code you changed, report "no related tests", not a pass.

If a check fails because of a fix, fix it, or undo that fix and mark it "Not fixed". List in the report only the results out of the ordinary, as the template's "Checks after fixing" says.

---

## Section 6 — Write the report

Once Section 4's calls are back and Section 5 is done, write the report as [output-template.md](output-template.md) says.

Show the findings, the ❓ section's calls and the nitpicks in the review widget, when you have a tool that shows inline HTML widgets (`show_widget`). Each one gets a tick, a cross and a box for notes:

1. Read [review-widget.html](review-widget.html).
2. Pass its text to the tool exactly as it is, with one change: replace `REVIEW_JSON_HERE` with the findings and calls as strict JSON, in the shape below.
3. Show it after the rest of the report. The text report is then only the "Checks after fixing" list, if it has anything in it.

The widget shows its sections in this order, and leaves out any that are empty. Each item keeps its number from the report:

1. **Needs your call** — open.
2. **Engineering calls** — collapsed.
3. **Critical and high** — the Critical and High findings, open.
4. **One section per reviewer** — the Medium findings, collapsed.
5. **Nitpicks** — collapsed.

```json
{
  "findings": [
    {
      "id": "1",
      "severity": "high",
      "reviewer": "correctness",
      "title": "The Darkham Horror print page leaves out the last card of each group",
      "body": "Anyone printing the campaign gets a deck with one card missing from every encounter set. Print each group to its end.",
      "files": [
        {
          "location": "src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.jsx:132",
          "description": "the function that picks the images for one group of cards"
        }
      ],
      "details": [
        "A group's `endIndex` is already one past its last card, and `getCardImages` takes one off it again.",
        "Remove the extra subtraction from `getCardImages`."
      ],
      "outcome": "✅ Fixed — the page now prints every card in each group."
    }
  ],
  "calls": [
    {
      "id": "4",
      "group": "needs",
      "verdict": "fix",
      "title": "The print page now assumes two players, and nothing says why",
      "proposed": "Go back to four players, the most the campaign is made for.",
      "before": "With no number of players in the address, the page printed enough supply cards for four players.",
      "now": "With no number of players in the address, it prints enough for two.",
      "context": "The downloads page links here without a number of players. A group of three or four would find cards missing after they'd printed and cut the deck.",
      "files": [
        {
          "location": "src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.jsx:7",
          "description": "the line that reads the number of players from the address"
        }
      ],
      "details": [
        "The decision-maker's question: how many players should the page assume when the address doesn't say?",
        "The decision-maker's issue: the default changed from 4 to 2, and nothing in the code or the roadmap step explains it.",
        "The decision-maker's proposal: change the default back to 4."
      ],
      "sources": [
        {
          "text": "The Darkham Horror page: says the campaign is for one to four players",
          "url": "https://github.com/..."
        }
      ],
      "reviewer": "design",
      "confidence": 85
    }
  ]
}
```

- Write the JSON as `JSON.stringify` would. Then replace every `&` with `&amp;`, and after that every `<` with `&lt;`. The widget turns them back before reading the data.
  - The `<` matters most. The text comes partly from PRs, commits and docs. A `</script>` left in it would end the data block, which breaks the widget or runs whatever follows it.
  - Don't use `\u003c` in place of `&lt;`. The tool call's own JSON turns it back into `<` before the widget sees it.
- `findings` holds every main finding and nitpick, as the markdown version would show them:
  - `severity` is `critical`, `high`, `medium` or `low`, with `low` for every nitpick. The widget picks each finding's section from it.
  - `reviewer` is the short tag, such as `correctness`. It names the section for that reviewer's Medium findings.
  - `title` and `body` are the summary from the template. `files` and `details` are its details: the file bullets, then the code-level issue and fix. A nitpick's summary is its `title`, with no `body`.
  - `outcome` holds the lines the template puts after a finding's summary: an accepted call's "Decided automatically" line, then the ✅ Fixed or Not fixed line. Leave it out when there are none. Write it without the template's bold or links: the widget shows `**` and `[text](url)` as they are.
  - `sources` is for an accepted call only: its strongest source, in the same shape as a call's `sources`, so its link can be clicked. Leave the source out of `outcome`.
- `id` is the finding's number in the report. `group` is `needs` or `engineering`, from Section 4. `verdict` is the decision-maker's call: `fix`, `leave` or `drop`.
- For each call, `title`, `proposed`, `before`, `now` and `context` are the template's rewrite of the call. Take `sources` from its Found while deciding, and `confidence` from its score, leaving out the note after the score. `details` holds the decision-maker's own Question, Issue and Proposed, as paragraphs starting with "The decision-maker's question:", "The decision-maker's issue:" and "The decision-maker's proposal:". A part that runs to several paragraphs keeps its label on the first one only.
- `files` are the file bullets from the details: each `location` with a `description` of what that thing is, in plain words.
- `details` is a list of paragraphs, like `files`, in plain text with no markdown apart from backticks round code names, which the widget shows as code.
- Each source is one item from "Found while deciding". Leave out `url` when it has no link, such as the "Checked with nothing relevant" line.

Without that tool, write the whole report in markdown instead, as the template says.

---

## Section 7 — After the report

### Tune

After showing the report, count the archive entries tuning hasn't learned from yet: `User's call` is `agreed`, `changed` or `rejected`, and `Learned` is `no`. If there are 5 or more, tune now, following `.claude/decision-maker/TUNING.md`. Then say in one line what it changed.

### Record the user's calls

The archive only teaches the decision-maker if it holds the user's calls. Their answers come back one of two ways:

- **From the widget's "Send to agent" button**, as one message:
  - The first line lists the calls: `Review decisions. Agreed: 4, 6. Not reviewed: 7, 8. Left open, discuss: 9.`
  - Each call or finding they disagreed with follows on its own line under `Disagree, discuss:`, as `- 5: <their comment>`.
  - Each note they added to one they agreed with follows under `Notes:`, as `- 4: <their note>`.
  - Any list with nothing in it is left out. Findings they left agreed by default aren't listed. Tell calls from findings by their number in the report.
- **In their own words**, such as "agree with 4", "for 5, leave it, I like it that way" or "6 is wrong". A call in "Engineering calls" they don't mention counts as not reviewed, and a call in "Needs your call" they don't mention stays open. A finding they don't mention counts as agreed.

Their answers on findings aren't archived: the decision-maker didn't make those calls, so they can't teach it. The exception is an `auto-accepted` call, whether Section 4 or `/vibe simple` accepted it: it shows as a finding but has an archive entry, so a disagreement on it is recorded as an overrule, as below.

Update that run's archive file straight away:

- **Agreed:** set `User's call` to `agreed`, or `agreed: <their note>` when they added one.
- **Not reviewed:** set `User's call` to `not reviewed`. An entry already `auto-accepted` stays as it is.
- **Disagree:** leave `User's call` as `pending` while you discuss it. Once the discussion settles it, set it to `changed` or `rejected` as the README says, with the user's reason. Their comment is usually the reason.
- **Left open:** leave `User's call` as `pending`.
- If they give no reason for a change or rejection, ask for one in a single line. The reason is what tuning turns into a rule.
- They can overrule an accepted call too.
- If their reply contains a fact about the site, add it to `context.md`, following the README's "Principles and context".
- Commit the files you changed, as in Section 4.

### Act on the answers

- **Calls:** carry out every agreed and not-reviewed call. Fix the `fix` calls the way the decision-maker proposed, following Section 5's "How to fix" and "Check the fixes", and leave the `leave` and `drop` calls as they are. Then start a discussion on each call they disagreed with or left open, one at a time, starting with the ones in "Needs your call". Once a discussion settles a call, fix it the way they decided. Undo or redo any accepted fix they overruled.
- **Findings:** an agreed finding changes nothing: its fix stays, or it stays "Not fixed". Discuss each finding they disagreed with after the calls, and ask why in one line if they left no comment. Undo or redo its fix once the discussion settles it.
- **Notes on agreed calls or findings:** act on one that asks for something, such as an extra change, as you would any reply.
