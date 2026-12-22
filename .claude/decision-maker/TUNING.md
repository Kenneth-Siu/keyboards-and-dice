# Tuning the decision-maker

How to turn the user's calls in the archive into better decisions. It runs at the end of a review, as `review-changes` says. The user can also run it by hand by asking Claude to follow this file.

Tuning writes only to this folder: rules to `principles.md`, facts to `context.md`, marks to the archive, and the log.

## Before you start

Note whether any file in this folder already has uncommitted changes, for step 7.

## 1. Collect

Read every entry in `archive/` whose "User's call" isn't `pending`, `auto-accepted` or `not reviewed`, and whose "Learned" is `no`. Leave an `auto-accepted` or `not reviewed` entry's "Learned" as `no`, so it's read if they overrule it later. Also read the "Seen once" list in `tuning-log.md`.

If there are no new entries, stop without changing anything or writing to the log.

## 2. Sort each overruled call by why the user overruled it

For each `changed` or `rejected` entry, read their reason and decide which of these it is:

- **The agent didn't know a fact.** Add the fact to `context.md`, as `README.md` says. If the fact is about how the site should work, and the roadmap step doesn't say it, add a suggestion to record it there too.
- **The agent weighed things differently from the user.** Add or edit a rule in `principles.md`, under a heading for that kind of decision. Name one example as the PR or commit where the call was made: find it from the archive entry's branch and date. If the change isn't committed yet, describe the case in one line instead.
- **The agent missed evidence that existed, or reported it badly.** This is a change to `.claude/agents/decision-maker.md`. Add it to the "Suggestions" list in `tuning-log.md`, so the user can make the change.

Before adding a rule, check `principles.md`. If it already says it, don't add a copy.

Give extra weight to an entry marked `changed (was auto-accepted)` or `rejected (was auto-accepted)`. It accepted that call without asking, so a wrong one went into the code or the report unchecked.

Read the `agreed` entries too. When the agent gave a confidence under 70 and the user agreed, look for a rule it was missing that would have made it sure.

A rule about code design in general belongs in the `code-design` skill. Add it to the "Suggestions" list.

## 3. Don't write a rule from one call

One overruled call may be a one-off. Write a rule from a single entry only when the user's reason states a general preference ("I always...", "never..."). A fact is different: one statement from the user is enough to record it.

Otherwise, add the pattern to the "Seen once" list in `tuning-log.md`, with the archive entry. When a later entry matches a pattern on that list, write the rule and remove the pattern from the list.

## 4. Write the rules well

- Treat each file as a description of how things are done now, not a list of lessons. Edit the section the rule belongs in; add a section only if none fits.
- When a new rule contradicts an old one, replace the old one. Say so in the log.
- Write in plain English: short common words, sentences under 25 words, and the literal thing rather than an image of it.

## 5. Mark the entries

Set "Learned" to `yes (<YYYY-MM-DD>)` on every entry you read in step 1, including ones that changed nothing.

## 6. Log what changed

Add a dated section to `tuning-log.md`, straight after the "Suggestions" list so the newest run comes first, in this format:

```markdown
## <YYYY-MM-DD>

Read <n> entries: <n> agreed, <n> changed, <n> rejected.

- Added a rule to `principles.md` › <heading>: <what it says, in short>
  - Why: <the archive entry> — <the user's reason, in short>
- Replaced a fact in `context.md` › <heading>: <what changed>
  - Why: ...
```

The commit holds the exact text, so the log only needs a summary. If the run changed nothing, still add the dated section with the counts and "No changes".

## 7. Commit

Commit every file the run changed in this folder as one commit, and only those files: `git add -- <files> && git commit -m "Tune review decisions: <one-line summary>" -- <files>`. Then follow the rest of "Committing the memory" in `README.md`, which says what to check before a push.

If a file had uncommitted changes before tuning started, leave that file out of the commit and say so in the report: those changes aren't tuning's. If the push fails, say so in the report.

## 8. Report

Finish with a short plain-English summary: how many entries you read, each change in one line, anything added to "Seen once" or "Suggestions", and whether the commit was pushed.
