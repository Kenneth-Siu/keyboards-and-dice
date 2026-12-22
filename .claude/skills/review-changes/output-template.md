# The review's output

`review-changes` writes its report in this format, in Section 6 of [SKILL.md](SKILL.md). Write one report, not one per reviewer. The rules below on how to word each finding apply in the review widget too, which keeps the numbers this template gives. Report only the findings and calls: start with the first one, and end with any unusual check results.

## Rewrite every finding and call for the people reading the report

The reviewers and the decision-maker write full notes for you, not for the user. Rewriting them is your job, and it's the most valuable part of the report. The report is read by the person who ran the review, who may be thinking about the site rather than the code, and by engineers who want the specifics. So give each finding and call two layers:

- **The summary, always shown:** for a finding, the title and one to three sentences, with no file paths or code names. A call's summary is laid out as below. Describe the finding at the highest level that's true for it, and describe the fix at the same level.
  - When a feature breaks or behaves wrongly, say what a visitor would see: "The print page leaves out the last card of each group."
  - When it only affects the code, describe the engineering idea: "The code that filters cards by colour now exists in two copies, so a fix to one can miss the other."
- **The details, folded:** one bullet per file or symbol, saying what the thing is in plain words ("`getCardImages` — the function that picks the images for one group of cards"), then the code-level issue and fix. Engineers read this, and so does anyone checking the code behind the summary.

When you write the summary:

- **Claim only what the details back up.** Raising a finding to what visitors see must not make it sound worse than the reviewer found: "may show out-of-date data" doesn't become "shows the wrong card". If the reviewer didn't say what a visitor would notice, describe the finding at the code level rather than guess.
- **Keep it short by leaving out points, not words.** Cut the side points the reader doesn't need to understand the finding or act on it, and write the points you keep in full sentences. Clipping words from every point leaves text nobody can read in one go:
  - Clipped: "getCardImages -1 on exclusive endIndex → drops last card; fix; name unclear."
  - Rewritten: "The print page leaves out the last card of each group. Print each group to its end." The naming point is a separate nitpick, not part of this finding.
- **Titles state the consequence, not the mechanism.** "The print page leaves out the last card of each group", not "Off-by-one in getCardImages".

The decision-maker's calls get the same two layers, laid out so the reader reaches the proposal first:

- **The title is the issue, as a statement.** Turn the decision-maker's Question and Issue into one sentence saying what's wrong: "The print page now assumes two players, and nothing says why", not "Is two the right default?"
- **Proposed comes straight under the title.** The reader learns what's wrong and what to do about it before the background.
- **Then Before and Now.** Never cut or fold them away: nobody can decide without seeing how it worked before and what the diff changed.
- **Then Context, when the reader needs more:** the decision-maker's Context and any part of its Issue the title didn't cover, such as which page it's on or why it matters. Leave it out when the title, Before and Now already say enough.
- Rewrite Before, Now and Context in the same way as a finding's summary, keeping every detail the reader needs to decide. A call's summary runs as long as these need.
- Reword Proposed closely: keep the same action, the same outcome and the specific thing being decided, such as a new name, a number or a file, in backticks when it's a code name. Leave file paths for the details.
- Put the file bullets in the details, with the decision-maker's own Question, Issue and Proposed as it wrote them, so the reader can check your rewrite.

For findings and calls alike:

- **Tag each title with its reviewer**, shortened: `[correctness]`, `[design]`, `[clarity]`, `[tests]` or `[docs]`. Leave out the reviewers' confidence scores: triage has already used them. Only the decision-maker's confidence appears, wherever the report shows one of its calls.
- **A PR description isn't a decision.** An agent usually wrote it, so it says what the change does, not what the user decided.
- **Emoji are fixed and sparse**: 🔴 🟠 🟡 for severity groups, ❓ for the decisions section, ⚪ for nitpicks, ✅ for a fixed finding. The review widget's own headings add ❓, ❔ and ❗. Nowhere else.

## Template

The findings below are made up, to show the format.

```
[Only when the base isn't the default branch, start with one line naming it, such as "Against `claude/smaller-images`, the PR this one is built on."]

## Findings

### 🟠 High

**1. [correctness] The Darkham Horror print page leaves out the last card of each group**

Anyone printing the campaign gets a deck with one card missing from every encounter set. Print each group to its end.

✅ **Fixed** — the page now prints every card in each group.

Details:
- `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.js:132` — the page's functions that turn card lists into images
- `getCardImages` — the function that picks the images for one group of cards
- A group's `endIndex` is already one past its last card, and `getCardImages` takes one off it again. Remove the extra subtraction.

[For a `fix` call Section 4 accepted, add a "Decided automatically" line after the summary, as nitpick 7 shows: the call's confidence, the decision-maker's reason in one short sentence, and its strongest source with a link. For a nitpick, put it at the end of the nitpick's line.]

[Add a ✅ line after the summary saying what you changed, at the summary's level, or "**Not fixed** — <why>" when Section 5 stopped on it. The details come last, as in the widget.]

[Repeat for each finding, grouped 🔴 → 🟠 → 🟡. Number findings globally — 1, 2, 3… — continuing through the sections below, so the user can say "finding 4" without naming the section.]

---

## ❓ Decisions to check

### Needs your call

**4. [design] The print page now assumes two players, and nothing says why**

**Proposed:** Go back to four players, the most the campaign is made for.

- **Before:** With no number of players in the address, the page printed enough supply cards for four players.
- **Now:** With no number of players in the address, it prints enough for two.
- **Context:** The downloads page links here without a number of players. A group of three or four would find cards missing after they'd printed and cut the deck.

Details:
- `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.js:7` — the line that reads the number of players from the address
- The decision-maker's question: how many players should the page assume when the address doesn't say?
- The decision-maker's issue: the default changed from 4 to 2, and nothing in the code or the roadmap step explains it.
- The decision-maker's proposal: change the default back to 4.

**Found while deciding:**
- The [Darkham Horror page](https://github.com/...) — says the campaign is for one to four players
- PR #12, 3 Oct 2026 — the owner kept four in a comment about printing once for every group ([link](https://...))
- Checked with nothing relevant: the roadmap

**Confidence:** 85 — the page states the most players directly. A newer decision in a PR or commit would change the call.

[Every call Section 4 put in "Needs your call", numbered globally like the rest. List the ones that came from nitpicks last. No intro saying how the calls were made, and no description under the heading. Each one is the reviewer tag and the issue as the title, then Proposed, then Before, Now and Context, then the details, then Found while deciding and Confidence, the order the widget uses. Keep "Found while deciding" and "Confidence" as bold lines, not bullets, so markdown doesn't run them into the Details list. Confidence is the decision-maker's score and its note on what would change the call, as it wrote them. Keep every evidence item and its link: that's what lets the user check the call.]

### Engineering calls · 2

**5. [clarity] The name of the function that lists a group's images doesn't say it leaves out card backs**

**Proposed:** Rename it to `listCardFronts`, so the name says it leaves out the backs, and update the two places that use it.

- **Context:** Its name suggests it lists every image in the group, but it only lists the fronts.

Details:
- `src/shared/darkhamCardList.js:8` — `listImages`, the function that lists a group's images
- The decision-maker's question: should `listImages` be renamed?
- The decision-maker's proposal: rename `listImages` to `listCardFronts` and update its two callers.

**Found while deciding:**
- Code: both callers expect only fronts — `src/frontend/pages/darkham/printAndPlay/PrintAndPlayPlayer.js:20`

**Confidence:** 84 — a caller that wants the backs too would change the call.

**6. [clarity] The function that groups cards by rarity uses a `for` loop where the code around it uses `map` and `filter`**

**Proposed:** Leave it as it is.

Details:
- `src/shared/cardList.js:40` — the loop over cards in the function that groups them by rarity
- The decision-maker's question: should the loop use `map` and `filter`?

**Found while deciding:**
- The repo's principles: don't rewrite working loops for style — `.claude/decision-maker/principles.md`

**Confidence:** 92 — none.

[Every call Section 4 put in "Engineering calls", under one heading with the count in it. The same layout as above. Use plain markdown here, with no HTML tags such as `<details>` or `<u>`: this version is for places with no widget, such as the terminal, which may print them as text. Omit the heading if there are no engineering calls.]

[Omit the whole ❓ section if it's empty.]

---

## ⚪ Nitpicks

7. ✅ [clarity] A helper that sorts cards by rarity changes the array it's given, which can surprise the code that calls it. Details: `src/shared/cardList.js:33` — `sortByRarity` sorts its input array in place; use `toSorted` instead. Decided automatically (confidence 92): the repo's principles say helpers don't change their inputs, from `.claude/decision-maker/principles.md`
8. [tests] A test's name describes a different behaviour from the one it checks. Details: `src/frontend/pages/App.test.js:12` — the name says "sorts" but it checks filtering. **Not fixed** — the test checks sorting as well as filtering, so the code doesn't match what the finding describes

[The nitpicks left after Section 4, one line each: the reviewer tag, the summary, then "Details:" with the file and the code-level fix. Put the fixed ones first, each starting with ✅, then the ones Section 5 stopped on, each ending "**Not fixed** — <why>". Omit the section if empty.]

---

## Checks after fixing

- The tests — no test covers `src/shared/cardList.js`
- The build — couldn't run, because this machine has no network to fetch Node 14
- The working tree already had uncommitted changes, so the fixes are mixed in with them.

[Only what's out of the ordinary: a check that failed or couldn't run, with why; "no related tests" for changed code; and uncommitted changes from before the review. Omit the section when there's nothing to list.]
```
