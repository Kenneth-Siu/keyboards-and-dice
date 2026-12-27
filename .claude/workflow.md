# How the user works

This is a solo project. There are three ways of working, and the Claude setup in `.claude/` is shaped around all three. Read this before adding or changing a skill, agent, hook or rule, so the change fits how the work actually happens.

## In a local session: hands-on

- The user works with Claude bit by bit, on their own computer, steering as they go.
- Work goes straight to `main`, with no branch and no pull request. Claude commits without asking, and pushes only when the user says to. "Git" in the root [CLAUDE.md](../CLAUDE.md) has the rules, and "Checks" there says what to run before each push.
- The user asks for a review when a piece of work is done, with `review-changes`.
- So skills for this mode should help a person who is present. `review-changes` leaves its fixes uncommitted, so the user can read them as one diff, and commits only the decision-maker's memory. Don't start a review the user didn't ask for.

## In a cloud session: hands-off

- The user is away from their computer, or on another one.
- The work is usually a small roadmap step that was planned beforehand, so Claude can pick it up alone.
- Work goes on the session's branch and ends as a pull request into `main`, ready for review. The session watches it, so the user can steer it with PR comments.
- These sessions run in a saved environment on claude.ai. [cloud-environments/keyboards-and-dice-cloud.md](cloud-environments/keyboards-and-dice-cloud.md) is a copy of its settings, kept in step by hand, so change both together.
- The user starts it one of two ways:
  - `/vibe simple` or `/vibe tricky` on a roadmap step. Simple plans, builds and settles review calls without stopping. Tricky stops for the user to approve the plan and decide the review's calls. A coordinating session can also start child sessions that run `vibe` themselves. It may merge their pull requests, as "Who merges" in the root [CLAUDE.md](../CLAUDE.md) says.
  - Chatting through the work by hand, making a plan, then running `/open-pr`.
- `vibe`, `open-pr` and `security-check` run only in cloud sessions, because local work never has a pull request. They run the checks under "Checks" in the root [CLAUDE.md](../CLAUDE.md) before they push.

## By itself: the security check

- `/security-check` runs in a cloud session and updates packages with known security faults. It never waits for an answer partway.
- It runs the checks in a closed-off copy, because it tests packages that may be harmful.
- Every run runs the full browser tests. When it tested no update, it runs them on the newest `main`. It reports a failure there to the owner, and doesn't fix it.
- When every check passes and nothing a visitor gets is different, apart from the code behind the pages, it merges its own pull request, which publishes the site, and says whether the deploy worked. "Who merges" in the root [CLAUDE.md](../CLAUDE.md) has the limits.
- When only screenshots differ, it shows them to the owner, and merges if the owner says yes in that session.
- Otherwise it leaves the pull request open for the owner, or reports why there isn't one.
- The first line of its report says whether it needs the owner. If it does, it also sends them one notification. The next week's run does the same if the problem is still there.

### Every week

The scheduled task below may not be there or switched on yet. [The weekly schedule](../docs/roadmap/m04-secure-packages/06-weekly-schedule.md) is the step that sets it up.

- A scheduled task on claude.ai starts a new cloud session each week and tells it to run `/security-check`. The rules are all in the skill, so the task's own text stays short.
- **To start it by hand:** open the task at [claude.ai/code/routines](https://claude.ai/code/routines) and click **Run now**, or run `/security-check` in a new cloud session.
- **To pause it:** turn off the switch at the top of the task's page. Turn it on again to carry on.
