# Run the security check every week

A scheduled task starts a Claude cloud session each week, which runs [the security check](x-04-merge-by-itself.md) and reports to the owner.

## Acceptance criteria

- A scheduled task starts a new cloud session on this repo each Sunday and runs the skill from start to finish. Its time is set in UTC, so it doesn't move when the clocks change. The owner chose this.
- Every run runs the full browser tests, on the newest `main` if it tested no update. It reports a failure there as something that needs the owner, and doesn't fix it. The owner chose this.
- When something needs the owner, the report says so in its first line, and the owner gets one notification. Otherwise there's no notification.
- `.claude/workflow.md` says how the weekly check works, how to start it by hand, and how to pause it.
- **By hand**, before the schedule is turned on: the owner says when to start it.
- **After merging:** the owner reads the first scheduled run's report. It says whether each part worked: testing, opening and replacing a pull request, merging, the deploy and the notification. It says "not tried" for a part that wasn't needed.

## Additional information

- **The time it runs:** the owner gives it when the scheduled task is made, so it isn't written here.
