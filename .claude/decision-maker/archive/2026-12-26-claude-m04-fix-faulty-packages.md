# claude/m04-fix-faulty-packages · 2026-12-26

Scope: uncommitted

## 1. Where should the note that `npm update` can hang be kept: in step 02, in step 03 or in the root `CLAUDE.md`?

**Context:** Visitors never see this. The fourth milestone keeps the site's packages safe. Step 02 fixes two faulty packages and adds `.npmrc`, which stops npm picking versions less than 7 days old. Step 03 builds a skill that updates packages in a cloud session, and step 06 runs it every week with nobody watching.

**Before this change:** There was no `.npmrc` and no 7-day limit. `npm update` finished in a few seconds.

**What this change does:** It sets the limit. `npm update` can now run without ever finishing, and the change records that in step 02, under "Additional information".

**Issue:** The hang is real, and this change causes it. Step 02 will be marked finished once the owner turns on Dependabot alerts, and nobody has a reason to open it after that. The next people to update packages will be the ones building and running step 03. The note is also partly wrong: only `vite` causes the hang, a too-new `globals` gives an error, and `npm update vite` hangs too. It matters less than the finding suggests, because the hang ends by itself on 28 December 2026 and is unlikely to come back: npm won't put a too-new version in `package.json` while the limit is on.

**Call:** fix

**Kind:** engineering

**Proposed:** Delete the bullet from step 02. Add a corrected one under "Additional information" in `docs/roadmap/m04-secure-packages/x-03-security-check.md`, and nowhere else. Leave the root `CLAUDE.md` alone. npm behaves the same either way. Whoever builds step 03 sees the warning before choosing commands for a job that runs unattended.

**Why:** The docs rules give each fact one home, where the work it affects will load it. Not step 02: the user has already agreed to move a warning like this out of a step that was about to be finished. Not the root `CLAUDE.md`: that earlier warning was a lasting trap that anyone editing two files could fall into, while this one ends in two days, rarely returns, and only affects someone updating packages. Step 03 is the next step that updates packages, and says to try "an ordinary update first".

**Found while deciding:**

- Trials with npm 11.21.3 in scratch copies, 2026-12-26: with only `vite` or both versions too new, `npm update` hung. With only `globals` too new, it gave an error. With neither, it finished in 2 seconds. It also hung without the two new pins. `npm install` with no lock file hung too.
- npm's registry, read 2026-12-26 — `vite` 8.4.5 and `globals` 17.15.1 both came out on 21 December, so both are 7 days old on 28 December
- npm's own help text for `min-release-age` — it says the command "will error" when no version is old enough, so hanging looks like a fault in npm
- An open npm bug report whose title describes the same hang for `npm install`; only the title was seen — https://github.com/npm/cli/issues/9891
- Past call the user agreed to, 2026-12-23 — moved a warning out of a step about to be finished, into the root `CLAUDE.md` — `.claude/decision-maker/archive/2026-12-23-claude-m02-links-and-downloads-2.md`, entry 2
- Past call that a note in a finished step isn't seen. Accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 15
- Docs rules — what the root `CLAUDE.md` is for, and one home for each fact — `.claude/skills/docs-writing/SKILL.md:39`, `:59`
- Step 03 — "tries an ordinary update first" — `docs/roadmap/m04-secure-packages/x-03-security-check.md:10`
- Checked with nothing relevant: `principles.md`, `context.md`, the milestone's changelog entry, pull request 12

**Agent confidence:** 82 — the user agreed to the same kind of move before, but to the root `CLAUDE.md`. They'd change the call if they want every session warned, or if they think a two-day problem isn't worth a note at all.

**From:** docs-reviewer, medium, confidence 55

**User's call:** auto-accepted

**Learned:** no

## 2. Should the comment in `.npmrc` be reworded to say which edit to avoid, or is giving the unit and the reason enough?

**Context:** Visitors never see this. `.npmrc` holds npm's settings for this repo. Its one setting, `min-release-age=7`, stops npm picking a version less than 7 days old, because a hijacked release is most likely to be found in its first days.

**Before this change:** The file didn't exist, and npm could pick a version published minutes earlier.

**What this change does:** It adds the setting with this comment: "Days a version must have been out before npm picks it. A hijacked release is most likely to be found in its first days."

**Issue:** The finding is real but small. The first sentence says what the setting does, which the repo's comment rule doesn't allow. The second gives the reason, but leaves the reader to work out the mistake. That mistake is tempting: when the limit blocks a version, npm stops with an error or hangs, and none of the repo's checks would notice a lower number.

**Call:** fix

**Kind:** engineering

**Proposed:** Replace the comment with one line, `# In days. Don't lower it to get a newer version: a hijacked release is most likely to be found in its first days.`, and keep the setting as it is. npm behaves exactly the same. Someone whose update is blocked then sees, in the file they're about to edit, that they shouldn't lower the number, and why.

**Why:** The comment rule asks for the wrong edit and what goes wrong. Nothing nearby says it and no check catches it, so the comment should stay, but name the edit. "In days" stays because the setting's name doesn't give the unit.

**Found while deciding:**

- Comment rule — name the wrong edit and what breaks, never what a value is for — `.claude/skills/code-clarity/SKILL.md:83`
- The rule's two checks, and its example of a short unit label — `.claude/skills/code-clarity/SKILL.md:96-97`, `:110`
- npm's own help text — to install a fix the limit blocks, it suggests exempting the package or relaxing `min-release-age`
- Trial in a scratch copy, 2026-12-26 — asking for a version that's too new stops with "No matching version found"
- Step 02 — sets the limit at 7 days, for the reason the comment gives — `docs/roadmap/m04-secure-packages/x-02-fix-faulty-packages.md:10`
- Step 03 — a version that's too new waits for a later week — `docs/roadmap/m04-secure-packages/x-03-security-check.md:12`
- Past call to reword a comment so it named the edit and the damage. Accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m02-lighter-images.md`, entry 12
- Checked with nothing relevant: `principles.md`, `context.md`, the milestone's changelog entry, git history

**Agent confidence:** 88 — the comment rule covers this directly. The only doubt is whether the user thinks the present wording already implies it well enough to leave.

**From:** clarity-reviewer, medium, confidence 65

**User's call:** auto-accepted

**Learned:** no
