# 2026-12-26: Every user journey gets a browser test, and they run more often

The owner made three choices, so that the tests keep up with the site:

- **Every user journey has [a browser test](../m04-secure-packages/x-01-browser-tests.md).** A change that adds a journey, or changes one, adds or changes its test in the same pull request.
- **Claude runs the browser tests that a change adds or changes.** Before, it ran browser tests only when asked. The full set still runs only when asked and in the security check. The owner decided against also running tests that a change only touches.
- **[The weekly security check](../m04-secure-packages/06-weekly-schedule.md) always runs the full set.** Before, it ran them only on an update, so a week with nothing to update ran none. It reports a failure on `main` and doesn't fix it.
