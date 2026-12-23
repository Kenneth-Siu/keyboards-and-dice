---
name: code-design
description: Rules for how code is shaped at the function and module level — where a value or state lives, extend an existing module vs build new, how per-type behavior is dispatched, whether a value is shared or duplicated, how much abstraction to build, and the shape of a module or component. Use BEFORE writing any implementation plan or making one of these choices, and as the rubric when reviewing a plan or a diff: reviewers cite rules from this file by slug. Trigger on any planning task that adds state, a module, an abstraction or an interface, even when the user doesn't say "design". For the rules this site as a whole follows, such as staying static and keeping its addresses, see the root CLAUDE.md.
---

# Code design

This file holds general rules for how code is shaped: abstraction, interfaces,
modules and where values live. The rules for the site as a whole, such as
staying static and keeping its addresses, live in the root
[CLAUDE.md](../../../CLAUDE.md). Read both, and don't copy those rules here.

Two readers use this file. A **planner** walks the decision catalog and records
each decision point it hits in the plan's `## Decisions` section. A
**reviewer** checks a plan or a diff against the same catalog and rules.

## Planning with this file

- For each catalog decision the change touches, add an entry to
  `## Decisions`, in the shape below. A decision missing from that section is
  a review finding, even when the choice itself was right.

## The decision catalog

These are the decision points that keep coming up. Making one without saying
so is the failure this file exists to stop (finding slug:
`unsurfaced-decision`).

1. **Where a value or state lives** — a constant in code, a checked-in data
   file, the page's address, or React state.
2. **Extend existing vs build new** — module, component, folder.
3. **Dispatch** — how behavior that varies by type or kind is organized.
4. **Shared vs duplicated** — any value that two places use.
5. **Interface shape** — who calls it, and how general it is.
6. **Bans** — deciding NOT to use something. A ban leaves no trace in the
   code, so record it, or it gets argued again later.
7. **New dependency** — an npm package, a GitHub Action or another website the
   pages rely on.

## Decision record shape

This matches the Decisions format in the
[write-plan skill](../write-plan/SKILL.md). Each entry:

- **The decision**, in one line of plain words, in active voice: "We will
  store X in ...".
- **Why**, in an indented bullet.
- **The main rejected alternative or downside**, in an indented bullet, only
  where it's worth knowing. Most real design choices give something up. If a
  decision with a real cost lists only upsides, flag it (finding slug:
  `no-downside`).

## Rules

Each rule gives the default, what flips it, and a test a reviewer can run.
Findings cite the slug.

### Where values live

**`deploy-test`** — Pick where a value lives by who changes it and when.
A value only a developer changes, rarely → a constant in code. A long list,
such as every card in a set → a data file. A choice a visitor makes on the
page → React state. A choice worth linking to or bookmarking, such as
`?players=2` on the scenario print page → the address. There's nowhere to
save anything while the site is running, because it's plain files. Use the
simplest one that works.
_Test: for each new value, the plan says who changes it and how often._

**`one-fact-one-home`** — A value two places must agree on, such as a
rarity code, a card's name or a page's address, is ONE fact, not two similar pieces of code. Keep
it in one place. Here that's usually `src/config.js` or a file in
`src/shared`, which the pages import. "Duplication is cheaper than the wrong abstraction" and the rule of
three apply to similar _logic_, never to one fact.
_Test: would the two copies drifting apart cause a bug, not just mess? Then
keep one copy, however few copies there are._

**`find-the-documented-home`** — Before you create any new constant, module
or helper, search for where it already lives. Card rarities, colours and
grades are in `src/config.js`. The Space the Convergence cards are in
`data/rawCardList.js`, read through `src/shared/cardList.js`, and the Darkham
Horror print list is in `src/shared/darkhamCardList.js`. The names of the
Arkham Horror cards in the galleries and on the home pages are in
`src/shared/arkhamCardNames.js`. The Darkham Horror print pages work names out
from file names, in `src/shared/darkhamCardName.js`. Components and styles
several pages share are in `src/frontend/components/`. Anything one page needs
sits in that page's folder. The root `CLAUDE.md` has the rules that apply
everywhere. A home you didn't find still counts as a miss.
_Test: for each new place the plan creates, it says what was searched and why
nothing existing fit._

**`duplication-needs-a-contract`** — Copying a fact on purpose is fine only
across a boundary where the two sides can't share code. Then the plan must
say so and add a check that fails when the copies differ. A list of card
images held on another website is that kind of boundary: this repo can't see
the files, so only fetching them shows a missing one. Files under `src/`
build into one site, so this never applies between them.
_Test: any deliberate copy names the boundary and the test that catches the
copies drifting._

### Dispatch

**`kind-n-plus-1`** — One switch or if-chain over a type or kind is fine. The
same switch repeated in 2–3 or more places is not: adding a new kind means
finding and editing them all. Bring them together first, with a lookup
object keyed by kind, or one function per kind in one place, then add the
kind. (Example: if the gallery, the rankings and the print page each switch
over rarity to pick a name, a symbol and a number of copies, keep those three
together for each rarity instead.)
_Test: imagine adding one more kind to the planned design. One new file or
case is healthy. Edits in 3 or more existing places means restructure
first._

**`no-hierarchy-for-one-switch`** — The opposite guard. Don't add a class
hierarchy, strategy objects or a registry for a switch that occurs in
exactly one place, especially one with two cases.
_Test: count the places that switch. One place → keep the conditional._

### Abstraction budget

**`yagni`** — Build only what the current requirement needs. Watch for any
part of a plan justified by "will need", "for the future" or "extensible"
rather than by the roadmap step at hand. Work that makes code easier to
change, such as tests and refactoring, is never a `yagni` problem.
Speculative _features_ are.
_Test: every part of the plan names the current requirement it serves._

**`second-consumer`** — Don't make a shared abstraction for one user plus an
imagined one. First use: write it inline. Second: put up with the
duplication. Third: extract it.
_Test: count the real, named users of each proposed shared thing. Fewer than
two that exist now → inline it._

**`no-caller-flags`** — Don't make an existing shared function or component
serve a new caller by adding a parameter or prop that switches its behavior
(`mode`, `isPreview`, `skipValidation`). A function that needs a flag to
tell its callers apart isn't really shared. It's two functions merged into
one, and every caller has to read past branches meant for someone else. Give
the new caller its own function. Or move the part that differs out to the
callers, and share only the part that's truly common.
_Test: does the plan say "add a flag, option or mode to X so Y can use it"?
That sentence is the warning sign._

**`extension-needs-evidence`** — Ways to extend code without changing it,
such as a plugin registry or behavior driven by config, are bets. Add one
only where there's evidence things vary: a history of changes there, or a
named next variant in the roadmap.
_Test: each extension point names what will change through it. None → the
simple version wins._

### Module shape

**`deep-modules`** — A new module's or component's public surface should be
much simpler than what it hides. A wrapper with one function per function
underneath, or a layer whose whole job is "calls X", adds surface and hides
nothing. Merge it or delete it.
_Test: describe each new module in one line. If that line is just "passes
calls to X", cut the layer._

**`pull-complexity-down`** — Don't push decisions onto the caller. Watch for
a new option, required parameter or failure case whose purpose is to make
the caller decide something the module could decide with a sensible
default.
_Test: for each new option or failure case, could the module pick a default
or handle it? If yes, flag it._

**`split-by-knowledge-not-order`** — Splitting code by the order steps run
(read → check → transform → write) breaks down when steps next to each other
must both know the same format or rule. Split by what each part must know,
and give each design decision exactly one owner.
_Test: do two planned parts both need to know the same format or rule? Merge
them, or move that knowledge into one place._

**`no-split-for-tests`** — Don't add a function, file or layer only so a test
can reach code without a mock. A split made for the test leaves a piece that only passes a
call on. Mock the real boundary instead, such as the network. Moving logic out
of a component into a plain function is fine when the function does real
work, such as filtering cards: it would be worth having with no test at all.
_Test: would the function or file exist if no test called it? If not, cut
it._

### Extend vs build new

**`extend-by-default`** — Change the existing module rather than building a
parallel one. Two versions of the same thing drift apart. Building new is
justified only when extending would need a caller flag (`no-caller-flags`),
or the module already changes for several unrelated reasons.
_Test: a plan that creates `fooV2` or `newFoo` says which of those applies
to `foo`, and what happens to `foo`. If neither applies → extend._

**`make-the-change-easy-first`** — If the feature is awkward in the current
structure, plan two parts: first restructure without changing behavior, then
make a small feature change. Don't thread special cases through an awkward
structure to avoid touching it.
_Test: a plan full of "also handle X here, and here" is missing its
restructure step._

## Tensions: check both directions

These rules pull against each other on purpose. A reviewer who checks only
one direction pushes every plan the same wrong way.

- `kind-n-plus-1` vs `no-hierarchy-for-one-switch`
- `second-consumer` vs `one-fact-one-home`: similar logic can wait; a shared
  fact can't.
- `yagni` vs `make-the-change-easy-first`

## Questions that belong to the user

These turn on things the codebase can't tell you. The planner asks them
before presenting. The reviewer sends concerns that touch them to the user
instead of judging them:

- How often will this value change, and who changes it? (feeds `deploy-test`)
- Is the second user real or predicted? (feeds `second-consumer`)
- Is this throwaway, or something later steps build on?

## Reviewing against this file

- **Every finding cites exactly one rule slug from this file**, or a heading
  from the root `CLAUDE.md`. Don't raise a concern no rule backs.
- **Approve, don't loop.** If the plan already deals with a concern, or
  records the user's answer to it in `## Decisions`, it's settled. Don't
  raise it again. Approve a plan that already has everything you'd ask for.
- **Sort concerns into two groups.** Concerns the codebase can answer → ask
  for specific changes. Concerns that need the user (the list above) → say
  "ask the user these questions", worded so they can be asked as they stand.
- **Never flag:** naming, style or comments (the code-clarity skill owns
  those); performance worries with no named cause; "consider adding X"
  without a rule from this file; a missing downside on a small decision;
  detail in a plan's `## Steps` that doesn't change its `## Shape`.

## Sources

Fowler's refactoring catalog and bliki (repeated switches, YAGNI, rule of
three, Beck's design rules, preparatory refactoring); Ousterhout, _A
Philosophy of Software Design_ (deep modules); Sandi Metz, "The Wrong
Abstraction"; Larman, "Protected Variation"; Nygard and MADR decision
records.
