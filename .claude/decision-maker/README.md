# Decision-maker memory

The `review-changes` skill spawns the `decision-maker` agent (`.claude/agents/decision-maker.md`) for review findings that aren't clear-cut. The agent proposes the call the user would make, with its evidence. This folder holds its memory: the rules it has learned, the user's past calls and the facts behind them. It sits outside `.claude/agents/` because Claude Code reads every markdown file there as an agent.

## This repo is public

"This repo is public" in the root `CLAUDE.md` applies to every file here, archive entries included. When a call's evidence or reason includes something it rules out, write the general point without it.

## What's here

| Path            | What it holds                                                                              | Who writes it                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `principles.md` | How review issues in this repo are decided, as rules                                       | Tuning; the user                                                                                    |
| `TUNING.md`     | How tuning turns the user's calls into rules                                               | The user                                                                                            |
| `context.md`    | Facts the user has given about the site                                                    | `review-changes`, from the agent's "New context" and the user's replies; tuning, from their reasons |
| `archive/`      | One file per review run, with every decision and the user's call on it                     | `review-changes`; tuning marks entries it has read                                                  |
| `tuning-log.md` | Patterns seen only once, suggested changes to other files, and what each run changed       | Tuning                                                                                              |

## Committing the memory

Whoever changes a file here commits it on its own, with only the files it changed: `git add -- <files> && git commit -m "<what changed>" -- <files>`. That keeps the memory out of the diff of the work under review. Then follow the "Git" section of the root `CLAUDE.md`.

Before any push, run the check in step 2 of the [open-pr skill](../skills/open-pr/SKILL.md) on every commit not yet pushed, wherever you're running. Run only that step: the rest of the skill is for opening a pull request. If you have to correct a memory commit, put only the memory files in the new one, because other work may be waiting in the same folder. If the check finds something you can't take out, don't push, and say so in the report.

## Facts

`context.md` holds facts that help future decisions. A fact that every session needs while writing code belongs in the root `CLAUDE.md` or the roadmap instead, where agents look first.

## Archive files

Name each file `<YYYY-MM-DD>-<branch>.md`, with any `/` in the branch replaced by `-`. If the same branch is reviewed twice in a day, add `-2`. Every call from one review goes in that review's file, whichever decision-maker made it, including a second round for findings set aside while fixing.

```markdown
# <branch> · <YYYY-MM-DD>

Scope: <uncommitted | branch against <base branch>>
```

Each entry is the agent's block for that finding, as `.claude/agents/decision-maker.md` lays it out, with these changes:

- The heading is `## <finding number>. <the question>`, in place of the Question field.
- Confidence is renamed Agent confidence.
- Three fields go at the end: `**From:** <reviewer>, <severity>, confidence <n>`, then `**User's call:** pending` and `**Learned:** no`.

What the fields hold:

- **User's call** starts as `pending`, or `auto-accepted` when the call was accepted without waiting for the user, by `review-changes` or by `/vibe simple`. When the user replies, set it to `agreed` (or `agreed: <their note>` when they added one), or `changed: <what they decided> — <their reason>`, or `rejected: <their reason>`. Use their words for the reason where you can. When they overrule an `auto-accepted` call, write `changed (was auto-accepted): …` or `rejected (was auto-accepted): …`, so tuning can still tell it went in without asking.
- **`not reviewed`** marks an engineering call the user left on its default answer without looking at it. It counts as agreed for the fix. It says nothing about how the user decides, and neither does `auto-accepted`, so tuning skips both.
- **Kind** is copied from the decision-maker's output. `review-changes` uses it to decide which calls wait for the user.
- **Learned** starts as `no`. Tuning sets it to `yes (<YYYY-MM-DD>)` once it has read the entry, whether or not it changed anything.

## The tuning log

`tuning-log.md` has this layout:

```markdown
# Tuning log

## Seen once

<patterns seen in only one archive entry, each with that entry>

## Suggestions

<changes tuning can't make: to `.claude/agents/decision-maker.md` or the `code-design` skill>
```

Below these, each tuning run adds a `## <YYYY-MM-DD>` section, newest first, in the format `TUNING.md` step 6 gives.

## Principles and context

- **Principles:** rules grouped under headings by kind of decision, such as "Fix now or follow up" or "Tests". Each rule names one example: a PR or commit.
- **Context:** bullets grouped under headings by area, each with its source and date:

```markdown
## <area>

- <the fact>. <who decided or said it> in <source, with link>, <YYYY-MM-DD>.
```

Whoever adds a fact follows these:

- Keep each fact on one line.
- Keep only facts that still hold. Skip a fact that's already there. When a new fact replaces an old one, edit the old bullet rather than adding a second.
