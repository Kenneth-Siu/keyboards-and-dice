---
name: test-writing
description: "Quality bar and process for tests: map the change onto existing tests, list the cases, choose the test level, check each test would fail if the code broke, and keep a browser test for every user journey. Use before writing, updating or reviewing any test, or judging test coverage — 'add tests', 'is this tested', 'check the tests', 'update the tests'."
---

How to write, update and review tests so that each one would fail if the code it covers broke.

## Step 1: Learn the repo's testing conventions

**Before writing or changing any test**, read the setup rather than asking the user:

- "Checks" in the root `CLAUDE.md` says how to run the tests. The tests in `src/`, `looks/` and `securityCheck/` run in Vitest. `src/pages.test.jsx` renders pages, and `src/build.test.js` builds the real site and checks the files. The tests in `browserTests/` run in Playwright, and open the built site in Chromium. A page's address, its title and the element the browser test looks for go in `src/expectedPages.js`, which all three use.
- Read the test files near the code, if there are any, for their naming, setup and test data. In Vitest, write new tests with `describe` and `it`, and name the `describe` after the function or component under test. In Playwright, use `test` from `browserTests/siteTest.js`, with no `describe`, and a `for` loop where Vitest has `it.each`. Write each description as a sentence that says the behaviour, such as `it('shows only rare cards when the rare filter is on')`.
- A test's name says what the test is for, not what its expected value holds. Don't list the fields of the result, as in `it('groups the cards by grade, each with its name')`. When a change adds a field to what a function returns, extend the expected value, not the name. While you work in a test file, fix any name there that breaks these rules, even one your change didn't touch. Don't search other files for names to fix.

## Step 2: Write or update tests

Skip this step if the task is review-only with no code changes.

### 2a. Map the change onto existing tests

Before writing anything, find the tests that already exercise the code you changed. Search for the function or component by name. This tells you which existing tests the change belongs in — and that matters because the default is to **extend existing tests when the change alters behaviour they already cover**. A new test is for new behaviour, not for every new line of code.

| The change is...                                                                           | Usually do this                                                                                                                                                      |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A new field on an existing output, such as a card's data                                   | Add the field to the existing tests that assert on that output. Write a new test only for logic the field carries itself — defaults, conditional values.             |
| Changed behaviour of an existing path                                                      | Update the existing test's setup and assertions. Keep its original intent.                                                                                           |
| A new branch, error case, or rule                                                          | Write a new test.                                                                                                                                                    |
| Something where a new test would copy an existing test's setup and differ by one assertion | That assertion belongs in the existing test, not a new one.                                                                                                          |

A new test named after the feature rather than a behaviour is a sign the balance is off. Equally, don't cram unrelated behaviours into one test to avoid adding any — a new behaviour with its own setup deserves its own test.

### 2b. Enumerate the cases

Before writing test code, list every case the change introduces. The cases are in the diff — walk it line by line and ask "what inputs make this line behave differently?"

Worth a place on the list:

- **Logic** — Filtering, grouping, sorting, picking a card's images. This is where bugs have real impact.
- **State changes** — What the page shows after a visitor does something, such as turning two filters on. Check the outcome, not the steps.
- **Edge cases** — Boundary conditions, empty or missing inputs, max values, off-by-one. This is where bugs hide.
- **Bad input** — An address that doesn't exist, or a value in the address that isn't allowed, such as `?players=abc`.
- **Fallbacks** — Every default value, early return and "otherwise" branch is a case of its own, because nothing else exercises it.

Fine to leave off: trivial code, where a test would only prove "this line runs", framework internals, and implementation details.

Skipping a case is fine when the risk is genuinely low — how likely is it to break, and how bad is it if it does? But skipping has to be a decision you made looking at the list, not a case you never noticed.

For each case, write down the expected result before you run the code, from the roadmap step and the rules in `CLAUDE.md`. When neither covers a case, use what the page's own words promise the visitor, and ask the user if that's still unclear.

Tests are the spec, so never assert a result you know is wrong. A test that asserts it reads as a requirement, so whoever later fixes the behaviour sees it go red and takes the fix for a regression. What to do instead depends on the case:

- **A real bug that predates the branch:** assert the right result and mark the test with `it.fails`, or `test.fail` in Playwright: it passes while the bug is there and fails once someone fixes it, which tells them to remove the marker. Add the bug to [docs/roadmap/backlog.md](../../../docs/roadmap/backlog.md) so it gets tracked, and tell the user. A bug the branch itself adds gets fixed in the branch instead.
- **A small flaw kept on purpose,** because fixing it isn't worth the code: leave the case out, even when it's a fallback. For example, if two filters that match nothing show an empty page with no message, no test asserts the empty page.

### 2c. Choose the level for each case

Place each case at the cheapest level that would actually catch the bug:

- **Unit** — plain functions, such as the ones that filter cards or pick a group's images. Most cases live here: unit tests are fast, precise, and cheap to maintain, so cover every branch and edge at this level. Pass values in, check the value that comes back. When a change touches logic that sits inside a page component, move that logic into an exported plain function and test it there. The `no-split-for-tests` rule in [code-design](../code-design/SKILL.md) allows this, because the function does real work.
- **Page** — render a page and check what's on it. Use it for a break a unit test can't see: a page that fails to render, or a control that isn't connected to its logic. Keep these few, and don't cover every branch again here.
- **Browser** — open the built site in Chromium and use it as a visitor would. Use it for each user journey, and for a break jsdom can't see: a control a visitor can't click, scrolling, loading pictures, moving between pages, reaching a control with the keyboard, or the built scripts not running. "Every user journey has a browser test" below says which tests there should be. Try each thing once, and leave exact results, such as which cards a filter leaves, to the levels above. The `test` in `browserTests/siteTest.js` fails a test when the browser reports an error, and stands in for other sites' pages and pictures.
- **By eye** — how a page looks, on a phone-sized and a desktop-sized screen, and how the print pages print. Never test how something looks, such as its styles, sizes or colours. That test only repeats the code. Change the look on purpose and it fails, but break the look and it still passes. `npm run test:looks` isn't one of these tests: it only shows what changed between two builds, and a person says whether that's right.

Tests never fetch from another website, because they'd fail when that site is down. Checking that links and images on other sites still work is a separate job, run by hand.

A case about how something looks is checked by eye, not reported as a gap.

#### Every user journey has a browser test

A journey is something a visitor sets out to do, such as finding a card or getting a print page, from the first click to what's shown.

- **When planning browser tests,** map out all of the site's user journeys from what's there: the pages, their controls and the [roadmap](../../../docs/roadmap/README.md). Check that each has a test, and add one where it's missing.
- **When a change adds a journey, or changes what a visitor clicks, types or sees in one,** add or change its test in the same pull request, or before the same push in a local session. Otherwise the tests fall behind the site.
- **When a change removes something,** remove its steps from the tests.
- **When a change only moves or restyles something,** it needs no browser test.

### 2d. While writing

- Follow the repo's conventions for naming, structure, helpers, and where tests live — but treat existing tests as a style guide, not a quality bar. If nearby tests copy-paste their setup or repeat near-identical cases, don't add another copy; write it well and leave the old ones alone unless asked.
- Use the test runner's tools where they cut duplication:
  - **`it.each`** when several cases share the same act-and-assert shape and differ only in inputs and expected outputs. Adding a case becomes one line, which makes thorough coverage cheap.
  - **`beforeEach` and `afterEach`** for setup every test in a `describe` needs. `afterEach` runs even when the test fails. Use `beforeAll` only for setup that is costly and safe to share, since shared state between tests causes flaky results.
  - Don't over-abstract, though: a test should be readable on its own. When cases assert genuinely different behaviours, separate named tests beat one clever `it.each`.
- Use the repo's builders, fixtures, and helpers — don't create test data by hand if helpers exist.
- Prefer meaningful tests over shallow ones. "Meaningful" is about what each test proves, not about writing fewer tests — a missed edge case costs more than an extra test.
- When updating tests, keep the original intent while aligning with current code.

## Step 3: The quality bar

Every test you write must clear these checks. When reviewing someone else's tests, use this list as the review criteria.

### Correctness

- **Tests catch real bugs.** If the production code had a bug, would the test fail? Flag any test that would still pass with broken code. The usual causes:
  - It asserts a value the test itself set up, such as a mock's return value, so no production code decides the result.
  - It only checks that a mock was called (`toHaveBeenCalled`) when the outcome is what matters. Checking a call is right only when the call is the contract, such as a save.
  - Its assertion is too loose to fail, such as `toBeDefined` on a value that is never undefined.
  - It checks how something looks, such as its styles, or that it uses its own constants. See "By eye" in 2c.

### Coverage

- **Every enumerated case is accounted for.** Go back to the case list from step 2b. Each case is either covered by a test you can point to, or was skipped on purpose with a reason. If a case has neither, that's a gap — fix it now.
- **Relevant scenarios are covered.** The main success case, edge cases, negative cases, state preservation. Not every function needs all four — use judgment based on risk and complexity.
- **Changes landed in the right tests.** New behaviour got new tests; changed behaviour updated existing tests. No new test duplicates an existing test's setup just to add one assertion, and no existing test still asserts a stale output shape.
- **Cases sit at the right level.** Branches and logic are covered by unit tests, and page tests only cover what a unit test can't see. Apart from the one test each user journey needs, browser tests only cover what a page test can't see. How something looks is left to checking by eye.

### Design

- **Mocks stay at real boundaries:** things the code can't control in a test, such as time, randomness, or the network. Don't mock the site's own modules. A mock must behave the way the real thing does, so it doesn't return values the real one never would.
- **Each test has clear arrange/act/assert phases,** shown by blank lines rather than comments.

### Reliability and style

- **No flaky patterns:** timing, shared mutable state, or order between tests.
- **Duplication uses the test runner's tools, not copy-paste,** as in 2d.
- **Naming is descriptive.** Follow the repo's convention. A reader should understand the test's purpose from its description alone.
- **Structure matches the repo.** Tests go where the repo puts them.
- **Repo helpers are used.** Use existing test helpers, builders, and fixtures — not hand-rolled equivalents.
- **Tests pass.** Run them as "Checks" in the root `CLAUDE.md` says, and fix any failures. It also says which browser tests to run, and when.
