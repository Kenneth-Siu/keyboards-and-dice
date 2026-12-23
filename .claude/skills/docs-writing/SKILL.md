---
name: docs-writing
description: "Rules for CLAUDE.md files, READMEs, the docs in docs/, and the path-scoped agent rules in .claude/rules/. Use before writing, editing, splitting or reviewing one. Covers what belongs in these files, which file or folder each piece goes in, and what to cut. Triggers when you're about to add guidance for agents or developers, document a folder or system, add or edit a .claude/rules file, tidy or shorten a CLAUDE.md, or when a code change makes a doc wrong — even a one-line doc edit. Not for roadmap step contents (see docs/roadmap/CLAUDE.md), plans (see write-plan), commit or PR text, or code comments (see code-clarity)."
---

# Writing CLAUDE.md, READMEs, docs and agent rules

Apply these rules to whatever you're about to write, without narrating that you applied them. When you spot a break of these rules in a doc you're reading or editing, raise it.

**The rule everything below serves:** each line in these files should tell the reader something they need to work here safely and can't get from the code. Claude Code loads the root `CLAUDE.md` in every session, a folder's `CLAUDE.md` whenever it works in that folder, and a `.claude/rules` file whenever it reads a file the rule's `paths` match. So every line in those files costs space in every task that loads it, whether the task needs it or not.

## What belongs

Some context can't live in names, types or structure:

- **Gotchas.** Things that look safe to change but aren't, such as "adding a card to the middle of the Darkham Horror list moves every group after it, because groups are stored as start and end positions".
- **Links between files the code doesn't show.** A change here that needs a matching change somewhere else, such as a card's image being in this repo for the gallery and on another website for Cockatrice.
- **Counterintuitive decisions,** and design decisions that explain why the code is shaped oddly, such as why the print pages load every image at once.
- **The reason behind each rule.** A rule with its reason lets the reader judge a case the rule didn't foresee. "Keep every address working, because other sites link to these pages" does more than "Don't rename routes" alone.

The bar: a future developer or agent _needs_ it to work here safely. If they'd get it wrong without the line, keep it. If they'd only find it interesting, cut it.

## What to cut

- **Anything the code already shows.** Cut code examples that copy a function's call, lists of an object's fields, and tables of which file defines what. The reader can open the file. When the signature changes, the copy goes wrong without anyone noticing.
- **Constant values and counts,** such as "the set has 273 cards". They go wrong as soon as the code changes, and the code is where the reader checks them.
- **Lists of the files or modules in a group.** Describe the group by what its members have in common, and say how to find them, such as "every page component in `src/frontend/pages`". A list goes out of date as soon as someone adds a member. Naming one file is fine when it's the model to copy, or the one place something happens.
- **Copies of a list that lives somewhere else.** When a doc points at another file, an index or a tool, say what it is and what it's for, then stop. Don't repeat what it contains, such as the topics an index covers or the sections a file has. Written out in full, the copy reads as the authority, and it goes wrong as soon as the source changes. "The roadmap README, which lists every milestone and its status" is enough.
- **Detail about work that hasn't been done.** Say in one line what doesn't exist yet and link the roadmap step that adds it. The design for that work goes in the step file, where the person doing it will look.
- **History.** How the code used to work, what was tried and why it changed belong in `git log`. Changes to the plan itself go in [docs/roadmap/changelog/](../../../docs/roadmap/changelog/), one file per change, as the roadmap rules say.
- **Specs and requirements.** These live in the roadmap step files.
- **Narration of what the code does.** That's the code's job.
- **Cases where nothing changes.** When something works the same everywhere, say what to do and don't list the places it applies, such as "locally or in a cloud session". When it applies in one case only, name that case and stop. Don't add "but never in the other": the reader won't do it there unless told to. Spell out an exception only when an agent would otherwise get it wrong.

## Where each piece goes

Put each piece of guidance where it loads only for the work it applies to. This repo has these homes:

- **The root `CLAUDE.md`:** short rules that anyone changing code anywhere in the repo could break, plus links to the docs below. That includes the rules that apply across the whole site, each with its reason. There's no `AGENTS.md` here.
- **A topic doc in `docs/`:** reference on one subject that code in many folders relies on. There are none yet, only the roadmap. Link a new one from the root `CLAUDE.md`, because nothing loads it automatically.
- **A folder's `CLAUDE.md`:** what only someone working in that folder needs, such as how to keep the folder's files in step. See `docs/roadmap/CLAUDE.md` for the model.
- **A `.claude/rules` file:** guidance tied to a set of files rather than a folder, such as a file type (`*.scss`) or a few files spread across folders that must be kept in step. See "Writing `.claude/rules` files" below.

### CLAUDE.md and README in the same folder

In `docs/roadmap/`, the two are separate files with separate jobs:

- `README.md` holds the content itself, for humans and agents: the milestone list.
- `CLAUDE.md` holds the rules for agents who change that folder: how the files are laid out, and how to keep them accurate.

They aren't symlinked together. Follow the same split when a folder needs both. Agents load `CLAUDE.md` automatically but not `README.md`, so anything an agent must follow to work safely goes in `CLAUDE.md`, or in a doc it links to.

The code folders have no docs yet. When one needs guidance, start with a `CLAUDE.md` in it. Add a `README.md` only if a human would need content an agent doesn't.

**Rendered reference goes in a Markdown doc, not a doc comment.** A table or diagram renders in Markdown, but shows as raw source in a `/** */` doc comment. Put it in the doc and have the comment point to it.

## Say each thing once

Give each rule or fact one home. Other files that need it link there instead of repeating it. When two files both explain the same thing, they drift apart and the reader can't tell which is right.

A pattern that works well for a cross-cutting rule:

- The root `CLAUDE.md` gives the rule and its reason, or links to the doc that holds it.
- A folder's `CLAUDE.md` adds only what someone working in that folder needs on top.
- A `.claude/rules` file, if the rule needs one, covers only what someone editing the matching files must do, and points at the doc for the reasons.

## Keep it true

- When a change makes a doc claim wrong, update the doc in the same change. A wrong instruction is worse than a missing one, because the reader trusts it.
- Editing a doc usually means deleting, not only adding. When a change removes a reason, a limit or a special case, take out every line that existed to explain it.
- When a doc describes a temporary state, link the roadmap step that ends it, such as "The Steam links on the downloads pages are dead. [Fix the links and downloads](../../../docs/roadmap/m02-up-to-date/02-links-and-downloads.md) changes that." The link tells the reader when to stop trusting the line. When the step is finished, it's renamed with `x-` in front, so fix the link then, and usually the line too.
- When a doc names a file, module or folder, check it exists.

## How to write it

Write in plain English, following [the Plain English output style](../../output-styles/PlainEnglish.md). It holds the word and sentence rules, so they aren't repeated here. On top of it, for docs:

- Don't name the user. Docs outlive who's using them, and this repo is public. Describe the role or the situation instead: "the user", "in a local session", or just "stop and ask".
- Define any term the doc coins the first time it appears.
- Lead each section with the point. Put the detail after.
- Use headings that say what the section tells you, such as "Every address keeps working", not "Implementation notes".

## Writing `.claude/rules` files

A rules file is guidance that loads when an agent reads a file its `paths` match. This repo has none yet. Give a new one this shape:

- **Frontmatter `description`:** what the rule covers and when to read it, in a sentence or two.
- **Frontmatter `paths`:** globs for the files the rule applies to. Prefer a glob that catches new files of the same kind, such as `src/**/*.scss`, over a list of single files. When you must list single files, add new ones to the list in the same change that creates them.
- **Every path must match a real file.** A rule whose paths match nothing never loads. If the code it covers hasn't been written yet, say so and link the roadmap step that adds it, rather than listing files that don't exist.
- **The body:** the explanation the matching files need, with its reasons. Keep it to what someone editing those files must know.

## Example: before and after

Suppose a folder's `CLAUDE.md` opens with this table:

```md
| Component   | Defined in      | What it shows            |
| ----------- | --------------- | ------------------------ |
| `CardImage` | `CardImage.jsx` | One card, loaded lazily… |
```

It goes on with a full code example of using `CardImage`, a section on how searching the cards will work although that isn't planned yet, and the rule that every page keeps its address.

After applying these rules:

- The table and code example are gone. The component's name and code already say what it does.
- The section on searching is gone. It's an idea in the backlog, and the design goes in a step file once there is one.
- The rule about addresses is gone, because the root `CLAUDE.md` already gives it with its reason.
- What's left is what only this folder's code needs and doesn't show.

## Before you finish

Read the doc as an agent that's about to change one file in that folder:

- Would it get anything wrong without each line? Cut the lines where it wouldn't.
- Does any line list where a rule applies when it applies everywhere, or say where it doesn't when naming where it does is enough?
- If you edited the doc, did you delete what the edit made unneeded, or only add?
- Does any line repeat the code, or another doc?
- Is anything here that only applies to one subfolder or one set of files?
- Does every file, module and link it names exist?
- Does it hold anything the root `CLAUDE.md`'s "This repo is public" rules out?
- Is every claim still true after this change?
