# claude/m01-domain · 2026-12-23

Scope: branch against main

## 2. Should the example in the docs-writing skill keep linking a real, unfinished roadmap step, or use a made-up one that never needs changing?

**Context:** No visitor sees this. `.claude/skills/docs-writing/SKILL.md` holds the rules Claude follows when it writes docs in this repo. One rule says that a doc describing something temporary should link the roadmap step that ends it. A one-line example shows the pattern. The rule itself is not in question, only the example.

**Before this change:** The example read "The site is at a temporary address", with a link to the domain step while that step was unfinished.

**What this change does:** The domain step is now finished and its file and folder are renamed with `x-`. The diff swaps in another real, unfinished step: "The Steam links on the downloads pages are dead", linked to `x-m02-up-to-date/x-02-links-and-downloads.md`. That statement is true today and the link works.

**Issue:** The issue is real but small. The example was already built this way, so this change continues the weakness rather than creating it. The example has to describe something unfinished, so it goes out of date whenever its step is finished. That has already happened twice in two days: from the deploy step to the domain step, and now to the Steam links. It will happen again when the Steam links are dealt with. Each time, someone has to find a new unfinished step and rewrite a line whose lesson hasn't changed. If they miss it, the skill has a broken link and an untrue statement about the site.

**Call:** fix

**Kind:** engineering

**Proposed:** In `.claude/skills/docs-writing/SKILL.md`, line 71, replace the quoted example with a made-up one in backticks. Leave the rest of the bullet as it is:

- When a doc describes a temporary state, link the roadmap step that ends it, such as `This page has no images yet. [Add the images](<path to the step>) changes that.` The link tells the reader when to stop trusting the line. When the step is finished, it's renamed with `x-` in front, so fix the link then, and usually the line too.

This differs slightly from the reviewer's wording, which still said the Steam links are dead. That would become untrue when they're fixed, and could prompt the same rewrite again.

The rule and what it teaches stay the same, and finishing a step never touches this line again. The pull request description also needs a matching edit, because it says the skill "now uses the dead Steam links". It could say the example is now a made-up one, so it doesn't change when a step is finished.

**Why:** The example teaches a sentence pattern, and the pattern is just as clear without a real step. The skill's own rules favour docs that don't go out of date by themselves, and the history shows this line does so each time its step is finished. The fix is one line in a line this pull request already changes, so doing it now costs no more than leaving it. What's lost is a link the reader can open and copy the relative path from. Real links elsewhere in the docs show that. No principle or past call covers real against made-up examples, so the choice between the two is partly my judgement.

**Found while deciding:**
- Git history of the line, 22 to 23 December 2026 — the example has used three real steps in two days. It began with the deploy step, moved to the domain step when the site went online, and moves to the Steam links here — https://github.com/Kenneth-Siu/keyboards-and-dice/commit/820148d, https://github.com/Kenneth-Siu/keyboards-and-dice/commit/99b6bea, https://github.com/Kenneth-Siu/keyboards-and-dice/commit/75cb4f0
- Links and downloads step — it will fix, replace or remove the dead Steam links, which makes the new example untrue. It's the second step of the current milestone, so that isn't far off — `docs/roadmap/x-m02-up-to-date/x-02-links-and-downloads.md`
- Roadmap rules — a finished step is renamed, then the whole repo is searched for the old name, `.claude/` included, and every link is fixed. So a real link here always causes an edit later — `docs/roadmap/CLAUDE.md`, "Marking work done"
- Docs-writing skill — warns against content that goes out of date by itself, such as lists of files. It also teaches with a made-up example already, the "before and after" one that starts "Suppose a folder's `CLAUDE.md`" — `.claude/skills/docs-writing/SKILL.md:27`, and "Example: before and after"
- Docs reviewer's rules — made-up examples are fine when clearly labelled, so a placeholder path won't be reported as a missing file — `.claude/agents/docs-reviewer.md:58`
- Pull request 6, open on 23 December 2026 — says the example was swapped because the Steam links are "still to be fixed". It gives no reason for wanting a real step, and has no comments — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/6
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the tuning log, the archive (no entry on examples in docs, and every call in it is `auto-accepted`), comments on pull requests 3 to 5

**Agent confidence:** 75 — The history points one way, but nothing from the user covers this case. A sign that they prefer examples taken from this repo would change the call to `leave`, since the current text is accurate today. `docs/roadmap/step-examples.md` uses real steps on purpose, but most of its examples stay true after a step is finished and only their links need fixing.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
