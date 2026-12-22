---
name: learn
description: Capture a lesson from the recent conversation (or a user-specified topic) into the right home in this repo — the root `CLAUDE.md`, a folder's `CLAUDE.md`, a path-scoped `.claude/rules/<name>.md`, a skill's `SKILL.md` when the rule is scoped to that skill, or the Plain English output style for rules about wording and banned language.
disable-model-invocation: true
argument-hint: '[what to learn; empty to take it from the conversation]'
---

# Learn

Turn a lesson into a durable rule in a Claude config file. Apply the edit; the user can redirect afterwards.

This repo is public, so leave out anything the root `CLAUDE.md`'s "This repo is public" rules out.

## Step 1 — Identify the lesson

The user asked to learn: "$ARGUMENTS"

If there's text between those quotes, refine it into a single rule. Otherwise scan the recent conversation for the strongest candidate:

- **Corrections** — "no, don't…", "stop doing X"
- **Validated choices** — "yes exactly", silent acceptance of an unusual approach
- **Surprises** — a non-obvious codebase fact (hidden constraint, gotcha)

If nothing clearly stands out, ask one short question instead of guessing.

## Step 2 — Pick the home

Every lesson goes somewhere in this repo. Match the rule's scope to the destination's scope. Don't path-scope a rule that always applies; don't promote a path-specific rule to always-on. If two homes genuinely fit, pick the better and flag the call in your report.

Read the `docs-writing` skill first. It says which file each kind of guidance goes in, what to cut, and how to write it. The homes below follow it.

### How Claude words things — `.claude/output-styles/PlainEnglish.md`

Rules about wording and phrasing — an annoying word, a banned figure of speech, tone or formatting of prose — go in the output style. Its "Five ways writing fails the base rule" section has one `###` subsection per pattern, such as metaphor verbs and borrowed danger words.

To ban a new word or phrase:

- Add it as a bullet under the pattern it fits, with a plain replacement ("word" → "replacement").
- If it fits no existing pattern, add a new `###` pattern subsection in the same shape: a one-line rule naming the part of the base rule it breaks, then example bullets. Update the count in the section heading.
- Don't restate the catch-all — the section already says unlisted words matching a pattern are banned.

### Always on, anywhere in this repo — root `CLAUDE.md`

Short rules that anyone changing code anywhere in the repo could break, and the fallback for any lesson that fits none of the narrower homes below. There's no `AGENTS.md` here.

Give each rule its reason. Rules about names, comments and how code is shaped go in the `code-clarity` and `code-design` skills instead.

### Only for one folder — that folder's `CLAUDE.md`

Claude Code loads it whenever it works in that folder. See `docs/roadmap/CLAUDE.md` for the model. If the folder has no `CLAUDE.md` yet, create one and flag it in your report.

### Only for files matching a glob — `.claude/rules/<name>.md`

A rule with `paths:` frontmatter loads only when Claude reads a matching file. Use it when the rule is tied to a kind of file, or a few files spread across folders, rather than a folder. Pick `<name>` as a short kebab-case topic; each file covers one topic, so update an existing topic file in place. The repo has none yet, so the first one creates the folder.

Use the narrowest globs that capture the rule's real scope — over-broad globs load the rule on unrelated work.

### Only when skill X is doing its thing — that skill's `SKILL.md`

Edit `.claude/skills/<name>/SKILL.md` in this repo. If the skill only exists outside the repo, such as a plugin skill, pick the next-best home here, or offer to create a project skill.

Don't shoehorn a general rule into a skill because the skill mentions a related keyword.

## Step 3 — Place and write the rule

Treat the file as documentation for how things should be done, not a log of lessons. Find the relevant section and add, update, or remove content there; add a new section only if none fits. Match the file's existing structure (headings, ToC entries, code-block style, tone) and keep the change concise. If you overwrite a contradicting rule, flag it in your report.

## Step 4 — Report

Make the edit. Then report in three lines:

```
Learned: <one sentence>
→ <path> · <section heading or paths: glob>
Reason: <one line>
```

Add one extra line for any judgement call — picked between two homes, overwrote a contradicting rule, created a new file or directory — so the user can redirect you.
