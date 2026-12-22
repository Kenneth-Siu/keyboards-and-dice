# Roadmap: rules for agents

This folder holds the project plan. Keep it accurate, so the code and the plan don't drift apart.

## Layout

- [README.md](README.md) lists every milestone and its status.
- Each planned milestone has a folder, such as `m02-up-to-date/`. Milestone numbers have two digits so the folders sort in order. The folder holds only its steps. There's no README listing them: list the folder to see them.
- Each step is a numbered file in that folder, such as `01-bring-in-claude-setup.md`. The numbers give the order.
- When a step needs breaking down further, keep its file and add a folder next to it with the same name, such as `01-lighter-images.md` and `01-lighter-images/`. Put the smaller steps in that folder. This can repeat as deep as needed.
- Before working on a step, list its folder so you know the steps around it.

## Marking work done

The file and folder names show what's finished, so you can see progress by listing a folder.

- A step is finished only when every criterion has been checked, **By hand** jobs and **After merging** criteria included. If some can only be checked once the work is on `main`, leave the step's name alone in that pull request. Check them once it's published, then rename the step in a small follow-up change. The same goes for its milestone.
- When a step is finished, put `x-` in front of its name: `01-bring-in-claude-setup.md` becomes `x-01-bring-in-claude-setup.md`. If it has a folder of smaller steps, rename that folder too. When the last smaller step in a folder is finished, the step above it is finished as well.
- When a milestone is finished, do the same to its folder: `x-m01-back-online/`. Also mark it done in `README.md`.
- After any rename, search the whole repo for the old name, `.claude/` included, and fix every link to it.
- Finished items sort to the bottom of a listing. So the current milestone is the first `m` folder, and the next step is the first file in it, which may only need its final checks.
- [changelog/](changelog/) records how the plan has changed, one file per change.
- [backlog.md](backlog.md) lists features, known bugs and small jobs that don't belong to a milestone yet. When one is planned into a step, or fixed, remove it from the backlog.

## Milestones and steps

- Plan the next two milestones in full. Later ones stay as titles in `README.md` until they're close, with any notes for them in `backlog.md`.
- Each open question goes in the step it affects, under an "Open questions" heading. A question about a backlog item stays with that item.
- When a question is answered, replace it with the answer in that step: as an acceptance criterion if it changes what gets built, or under additional information if not.
- When a milestone is finished, plan the next title in full.
- When a step changes what the site is built with or how it's checked, update the root `CLAUDE.md` to match.

## Writing a step

A step says what to build, as something the site or the code can do. Leave out the tests it needs, and how the code inside is written: whoever builds it works those out from the repo's rules and skills. Mention tests only when building certain tests is the point of the step.

Each step file has these parts, in this order:

1. **A title**, as the file's `#` heading.
2. **A summary:** a short paragraph saying, at a high level, what the step builds.
3. **Acceptance criteria**, under `## Acceptance criteria`: a list of things that are true once the step is done, each one checkable. A decision that changes what gets built goes here, with its reason.
4. **Additional information**, under `## Additional information`, if there is any: reference material, code to port, starting values, and context that helps.
5. **Open questions**, under `## Open questions`, if there are any.

## Splitting a step

Split a step wherever there's a clean dividing line between two things it can do. Each smaller step:

- leaves the project building, and doing one more real thing that someone can check, on the site or in the code;
- takes a thin slice of what it needs, rather than one layer, such as all the data or all the pages;
- brings in data, packages and helpers only when it first uses them;
- avoids adding anything a later step will replace or remove. Add it only when the step wouldn't make sense without it;
- uses only what earlier steps built.

[step-examples.md](step-examples.md) shows these in this repo's plan.

A job only the owner can do, such as changing a setting on another website, goes in the step it belongs to, under the acceptance criteria, marked **By hand**. Say exactly what to do and when.

Mark a criterion that can only be checked once the work is on `main`, such as one about the live site, **After merging**.

## Changelog

Add a new file to `changelog/` whenever the plan itself changes: a milestone or step is added, removed, reordered or re-scoped, an open question is answered, or a choice about what the site is built with or where it's hosted changes. Name it `YYYY-MM-DD-short-name.md`, with the date and a few words of the title, so it sorts by date and two pull requests never add the same file. Its `#` heading is `YYYY-MM-DD: <what changed>`, and the text says what changed and why. Links start from the `changelog/` folder, so a step is `../m02-up-to-date/...`.

The changelog is a record, not a rule: read it to learn why an old choice was made before revisiting it.

Don't add entries for wording fixes or ticking off finished work.
