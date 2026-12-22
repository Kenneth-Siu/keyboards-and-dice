---
name: write-plan
description: >-
  The format every implementation plan in this repo uses: Decisions, then
  Shape, then Steps, and when to ask the user questions instead of putting
  them in the plan. Use before writing or presenting any plan, and before
  revising a plan after review or after the user replies. Triggers whenever
  you're about to call ExitPlanMode, write a plan file, or answer "plan this", "how would you do X", "make a plan for the
  roadmap step", even for a small change.
---

# Write a plan

A reviewer reads a plan to decide whether the approach is right, before any
code exists. They need the choices first, where they can disagree with them,
and the file-by-file detail last, where they can skip it.

A plan here is how to carry out a piece of work, often a step from
[docs/roadmap/](../../../docs/roadmap/README.md). It isn't the step file: the
step file says what to build and why, and follows the rules in
[docs/roadmap/CLAUDE.md](../../../docs/roadmap/CLAUDE.md).

A hook rejects a plan in plan mode that has no `## Decisions` or `## Shape`
heading. If that happens, restructure the plan rather than restating it.

## The format

1. **`## Decisions`** — every design choice where a reasonable engineer
   might pick differently: where a value lives, how a page is built, a new
   dependency. The `code-design` skill lists the decision points to look for.
   - Each top-level bullet is one decision, stated in a single readable line:
     the choice itself, in plain words.
   - Put the detail in indented bullets under it: why you chose it, and the
     main alternative or downside only where it's worth knowing. Keep each to
     a line or two.
   - A reviewer should be able to skim the top-level bullets alone, and read
     the detail only where they disagree.
   - If there are no real decisions, say so under the heading.
2. **`## Shape`** — the big picture in under 10 lines: what new parts exist
   and how data flows between them.
3. **`## Steps`** — the file-by-file detail, last. It's mostly for whoever
   implements the plan.

Describe what each step does, not how to write it: "add a function that filters
the cards by colour", not a function name, signature and body. The
implementer has the surrounding code in front of them, so they can match it
and adapt when it differs from what the plan expected. Naming existing files
and functions you'll change is fine. Spell out a new name only when other code
or data depends on it exactly, such as a page's address.
Those usually belong in Decisions anyway.

## Questions during planning

- If you have open questions or unresolved choices, ask the user before
  presenting the plan, with AskUserQuestion where you have it. Questions
  buried in plan text get approved past without an answer.
- If the user replies to a presented plan with a question, answer it in chat.
  Don't present the plan again until they've seen the answer and asked for
  the updated plan.
- When the user answers a question, record the answer in Decisions, so the
  implementer doesn't reopen it. If it answers an open question in a roadmap
  step, also replace that question with the answer in the step file, as
  `docs/roadmap/CLAUDE.md` says.
