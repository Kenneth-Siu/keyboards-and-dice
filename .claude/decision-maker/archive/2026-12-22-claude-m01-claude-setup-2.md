# claude/m01-claude-setup · 2026-12-22

Scope: branch against origin/main

## 33. When a roadmap step's work is already on `main` and only its final checks are left, what should `/vibe` do with it?

**Context:** Visitors to the site see nothing of this. `/vibe` is the skill that takes a roadmap step to a pull request in a cloud session. With no step named, it picks the first file without `x-` in the first `m` folder. Two steps have criteria marked **After merging**: the deploy step (m01/03) and the domain step (m01/04).

**Before this change:** `/vibe` put `x-` on a step before opening its pull request. A merged step was never picked again, but `main` could call a step finished before anyone had checked the live site.

**What this change does:** A step now keeps its name until its **After merging** criteria and **By hand** jobs are checked. The rules say to check them once it's published, then rename the step in a small follow-up change. `/vibe` has no path for that follow-up.

**Issue:** The finding is real, and the last round's fix for finding 9 caused it.
- **With no step named:** once the deploy step is merged, `/vibe` picks it again. Step 2 finds the code already does what's asked and stops with a report. It tells the user to mark the step done or rewrite it, without saying the live checks are what's owed.
- **With the domain step named:** `/vibe` may stop because the deploy step "isn't finished yet". That's a sensible stop, but it doesn't say how to clear it.

This will happen on the very next steps of M1.

**Call:** fix

**Kind:** engineering

**Proposed:** Give `/vibe` a short path for finishing a step. It checks and renames, and never builds or repairs anything.
1. **`.claude/skills/vibe/SKILL.md`, at the end of Step 1, add:** "If the step's work is already on `main` and only **After merging** criteria or **By hand** jobs are left, there's nothing to plan or build. Finish it instead, in either mode:
   - Check each one you can from here, such as by opening the live pages. Never count one as passed because it's likely.
   - If any fails, or can't be checked from here, change nothing. Report what passed, what failed, and what the user needs to do or confirm. If they then confirm the rest, carry on.
   - Once all are checked, mark the step done as Step 3 says. Skip Steps 4 to 6, since only names and links changed, then open the pull request and report as Steps 7 and 8 say."
2. **The same file, the "earlier step that isn't finished yet" stop:** change "Name that step." to "Name that step, and if only its final checks are left, list them."
3. **`docs/roadmap/CLAUDE.md`, "Finished items sort to the bottom":** end the line with "the next step is the first file in it, which may only need its final checks."

`/vibe` would then either finish the deploy step with a small pull request, or say exactly which checks are missing. In simple mode it still doesn't stop to ask: it ends with a report. A live check that fails becomes a report, not an unplanned fix.

**Why:** The roadmap rule already requires the checks and the follow-up rename, so this carries out a written rule rather than adding work. Only listing what's left would leave a cloud session, which is where the user is away from their computer, unable to finish a step. The one real risk is an agent ticking off something it couldn't see, such as a GitHub or GoDaddy setting. The proposal rules that out. The pull request still waits for the owner to merge it.

**Found while deciding:**
- Roadmap rules — a step is finished only when every criterion is checked, and the rename is a small follow-up — docs/roadmap/CLAUDE.md:17
- `/vibe` — picks the first file, stops for an unfinished earlier step, and stops when there's nothing to build — .claude/skills/vibe/SKILL.md:20, :29, :35
- Deploy step — two **After merging** criteria — docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md:7, :12
- Domain step — five **After merging** criteria, and a last by-hand job that can take a day to become possible — docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:7-16
- Past decision — finding 9 proposed keeping the name so "the next session sees that the live check is still owed". It was auto-accepted, so it shows intent but isn't the user's own call — .claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md, entry 9
- How the user works — cloud work is hands-off and ends as a pull request — .claude/workflow.md, "In a cloud session: hands-off"
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), changelog, PR 1 (placeholder description, no comments)

**Agent confidence:** 74 — the gap is clear, but how much `/vibe` does by itself is my judgement. If the owner would rather do the live checks, the smaller fix is to have `/vibe` list what's left and stop. I didn't check whether a cloud session's network can reach the live site. If it can't, this path ends in the report.

**From:** correctness, design, docs and test, MEDIUM, confidence 55-85

**User's call:** auto-accepted

**Learned:** no

## 34. Should the roadmap rules say how a milestone with no number works?

**Context:** Visitors see nothing of this. "Refresh the bio" is the only milestone without a number. It waits until the owner knows what they want the About text to say.

**Before this change:** The bio was the first step of M2, with its own file. Every milestone had a number.

**What this change does:** It makes the bio a milestone of its own, as a title in the README with status "Waiting". Its notes are in the backlog. The rules in `docs/roadmap/CLAUDE.md` still describe only numbered folders.

**Issue:** The gap is real but small. The rules don't name the folder the bio would get, or say whether it counts as one of the two milestones planned in full. "When a milestone is finished, plan the next title in full" could also seem to point at it, because it's the first unplanned row in the table. The sentence right under that table says it's waiting for the owner.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The README says why it has no number and what it waits for. The backlog says when it starts and holds the notes. Whoever starts it can pick a folder name then.

**Why:** An agent looking for the next title has to read the README, where the answer sits directly below the table. Only planned milestones get a folder, and this one isn't planned, so no rule is broken today. The docs rules keep a line in a `CLAUDE.md` only if someone would get it wrong without it, because the line loads for every task in that folder. A folder name for one future case doesn't meet that bar.

**Found while deciding:**
- Roadmap README — the bio's status is "Waiting", and the text below the table explains the missing number — docs/roadmap/README.md:11, :14
- Backlog — it starts when the owner knows what they want to say — docs/roadmap/backlog.md:7
- Changelog — it has no number so that it doesn't hold up the others — docs/roadmap/changelog/2026-12-22-roadmap-created.md
- Roadmap rules — only planned milestones have folders, and later ones stay as titles with notes in the backlog — docs/roadmap/CLAUDE.md:8, :27, :30
- Docs rules — the bar for keeping a line, and the cost of each one — .claude/skills/docs-writing/SKILL.md, the opening rule and "What belongs"
- The owner's answer, passed on in the prompt, 22 December 2026 — the bio waits as its own milestone — no link
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), the archive, PR 1

**Agent confidence:** 66 — it's a close call on a cheap line. A second unnumbered milestone, or an agent starting to plan the bio by itself, would make it a `fix`.

**From:** docs, design and test, LOW, confidence 45-55

**User's call:** auto-accepted

**Learned:** no

## 35. When the accessibility step needs a visible change to meet its contrast or keyboard criteria, how far can it change the site's look?

**Context:** Most of the site's pages show near-white text over a blurred, darkened picture. The third step of M2 asks for text that meets the usual contrast level (WCAG AA). It also asks for links and buttons to show when they're selected with the keyboard.

**Before this change:** The accessibility step had the same criteria. No rule in the root `CLAUDE.md` protected the site's look.

**What this change does:** It adds the rule "The site keeps its own look", which says the style is deliberate and not to redesign it. The accessibility step was only renumbered. Neither mentions the other.

**Issue:** The two don't contradict each other, because fixing contrast isn't a redesign. But nothing says how much change is acceptable. An agent could skip the contrast work to protect the look, or restyle pages in the name of contrast. `/vibe simple` could do either without asking.

**Call:** fix

**Kind:** product

**Proposed:** Add one criterion to `docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md`, after the contrast one: "The site keeps its look. Contrast and keyboard fixes are the smallest that meet the criteria above, such as darkening the picture behind the text a little more. The pictures, fonts, layout and overall colours stay. The pull request lists each visible change, with its reason."

Leave the root `CLAUDE.md` rule as it is. Visitors would get readable text and a clear mark on the selected link or button, on pages that otherwise look the same.

This differs from the suggested fix in two ways:
- It says "overall colours", because a faint piece of text may need a stronger shade.
- It asks for a list of visible changes rather than before and after screenshots. The static site step already lists its differences in the pull request that way.

**Why:** The owner's decision was "no redesign", and the step's criteria are part of the plan, so both should hold. The smallest change satisfies both. The code suggests small changes will be enough: text is mostly white or a pale tint, and the darkness of the background picture is one setting in a shared style. The limit belongs in the step because that's the only planned work it affects.

**Found while deciding:**
- The rule — the style is deliberate, so don't redesign it or swap it for a more usual look — CLAUDE.md, "Rules for the whole site"
- Changelog — the owner decided the site keeps its look, with no redesign — docs/roadmap/changelog/2026-12-22-roadmap-created.md
- Accessibility step — the keyboard and contrast criteria — docs/roadmap/x-m02-up-to-date/x-03-descriptions-and-accessibility.md
- Shared styles — background pictures are blurred and dimmed to 30% brightness by default, through one setting — src/frontend/components/mixins.scss:44-59
- Colours — text colours are white and pale tints — src/frontend/components/colors.scss
- Rankings page — one text colour is white at 20% strength, a likely contrast failure — src/frontend/pages/stc/rankings/Rankings.scss:111
- Focus styles — only the filter buttons on the gallery and rankings pages set their own, a blue border in place of the browser's outline — src/frontend/pages/stc/cardImageGallery/CardImageGallery.scss:110, src/frontend/pages/stc/rankings/Rankings.scss:79
- Static site step — visible differences are fixed, or listed in the pull request with a reason — docs/roadmap/x-m01-back-online/x-02-static-site.md:18
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), PR 1. The archive has nothing on contrast

**Agent confidence:** 76 — the limit follows from what the owner decided. I didn't measure contrast on any page. If a page needs more than a small change, or the owner puts the exact current look above AA contrast, the contrast criterion itself would need to be loosened.

**From:** design, LOW, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 36. Should the rule to check for secrets and private details before a push sit in the root `CLAUDE.md` and cover every push, or stay in the decision-maker's README?

**Context:** Visitors to the site see nothing of this. The repo is public, so anything pushed can be read by anyone and can't be taken back. Step 2 of the `open-pr` skill holds the check: two searches for keys, then a read of the diff and commit messages for private details. The question is which file tells a session to run it.

**Before this change:** The root `CLAUDE.md` said what must never be written in a commit, and when to push. It gave no check to run before a push.

**What this change does:** It adds "Before any push, run the check in step 2 of the open-pr skill" to "Committing the memory" in `.claude/decision-maker/README.md`. A session reads that file only when it works with the decision-maker's memory. The root `CLAUDE.md`, which every session loads, still doesn't mention the check.

**Issue:** The finding is real. The rule says "any push" and "wherever you're running", but it sits where most pushing sessions won't see it.
- **Local sessions:** commits go straight to `main` and wait until the user says to push. That can be a later session that never opened the README. `open-pr` can't cover it, because it stops at once outside a cloud session. So both memory commits and site commits can reach public `main` unchecked.
- **Cloud sessions:** the finding doesn't mention this, but the gap is there too. The root file says to commit to the branch and push it, and `open-pr` runs only when the work is done. A push made before then has no check unless the session read the README.

**Call:** fix

**Kind:** engineering

**Proposed:** State the rule once, at the end of "This repo is public" in the root `CLAUDE.md`, after the list:

"Before every push, local or cloud, run the check in step 2 of the [open-pr skill](.claude/skills/open-pr/SKILL.md) on every commit not yet pushed. In a local session, read that step and run only it, because the skill itself stops there. If it finds something you can't take out, don't push, and tell the user."

Then cut the README's paragraph down to what's special about memory commits: "Before any push, run the check that "This repo is public" in the root `CLAUDE.md` asks for. If you have to correct a memory commit, put only the memory files in the new one, because other work may be waiting in the same folder. If you can't push, say so in the report."

Leave `TUNING.md` step 7 as it is: it points at "Committing the memory", which still leads to the check. `open-pr` and `vibe` need no change either. Every push would then have the check behind it, whichever session makes it.

**Why:** The root file already says that nothing private may be pushed and that a push can't be undone. A check that protects that rule has to be where the pushing session looks. The `docs-writing` skill puts short rules that anyone could break anywhere in the repo in the root `CLAUDE.md`, and says to state each thing once. This fits both. The wider scope isn't really new, since the README already says "any push". The cost is about three sentences in every session, and a short search before each push.

**Found while deciding:**
- Root rules — nothing pushed can be taken back; local work goes to `main` and is pushed only when the user says; cloud sessions push their branch — `CLAUDE.md:15`, `CLAUDE.md:52-53`
- Memory README — the only place that asks for the check before any push — `.claude/decision-maker/README.md:23`
- `open-pr` — stops at once in a local session; step 2 holds the check — `.claude/skills/open-pr/SKILL.md:20`, `:51`. Its search covers `origin/main..HEAD`, which also works on a local `main` — `:58-59`
- `docs-writing` skill — what belongs in the root `CLAUDE.md`, and that every line there costs space in every session — `.claude/skills/docs-writing/SKILL.md:10`, `:39`, `:57`
- First review round, entry 14, 22 December 2026 — proposed the README as the place, because it asked only about pushes of the memory. It was auto-accepted, so it isn't the user's own decision — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 14
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), roadmap, PR 1's description and comments

**Agent confidence:** 82 — the need follows from a written rule, but nobody has written down where the check should go. A wish to keep the root file shorter, or to skip the check on local pushes the user has just asked for, would change the call.

**From:** design, MEDIUM, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 37. Should the plan hook's search pattern get a name, so a reader can tell what it matches?

**Context:** Visitors to the site see nothing of this. When Claude presents a plan, this hook blocks it unless it has `## Decisions` and `## Shape` headings. The hook receives the plan as JSON text, where a new line shows up as the two characters `\n`.

**Before this change:** There was no hook. The first commit on this branch added it with a plain text search, and the first review round replaced that with the current pattern.

**What this change does:** It searches with `grep -qE "(\\\\n|\": ?\")$heading"`. This accepts a heading only straight after a `\n`, or at the start of the JSON value.

**Issue:** The finding is real, though small. The pattern works, but nothing says what it means. The double quotes add a second layer of escaping, so four backslashes stand for one real one. Someone tidying them could make the hook block good plans or let bad ones through, and no test would catch it.

**Call:** fix

**Kind:** engineering

**Proposed:** Name the prefix in single quotes before the loop, and use it in the search:

```bash
line_start_in_json='(\\n|": ?")'
```

```bash
if ! grep -qE "$line_start_in_json$heading" <<< "$hook_input"; then
```

The hook would accept and block the same plans as now. Add no comment, since the name says what the pattern is for.

**Why:** The `code-clarity` skill says an expression that needs a comment to read should become a named step, and to rename or extract before commenting. It also welcomes small fixes. This one adds one line, removes a layer of escaping and doesn't change behaviour.

**Found while deciding:**
- The hook — the pattern, with no name or comment to explain it — `.claude/hooks/check-plan-format.sh:8`
- `code-clarity` skill — "Clear beats clever", and rename or extract before commenting — `.claude/skills/code-clarity/SKILL.md:46`
- First review round, entry 31, 22 December 2026 — proposed the current pattern so that only real headings count. It was auto-accepted, so it isn't the user's own decision — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 31
- Test, 22 December 2026 — I ran the current hook and an edited copy outside the repo on six made-up inputs, and they gave the same result on each. Both accepted two correct plans, one with a title first and Windows line endings. Both blocked `###` headings, headings mentioned or quoted mid-sentence, and a plan with no Shape heading. None of the inputs came from a real plan
- Checked with nothing relevant: `principles.md` and `context.md` (both empty), PR 1's description and comments

**Agent confidence:** 90 — the clarity rule covers this directly, and the test inputs gave the same results. Only a view that one line isn't worth touching would change the call.

**From:** clarity, MEDIUM, confidence 65

**User's call:** auto-accepted

**Learned:** no
