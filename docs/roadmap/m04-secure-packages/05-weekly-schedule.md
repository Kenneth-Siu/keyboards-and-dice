# Run the security check every week

A scheduled task starts a Claude cloud session each week, which runs [the security check](03-security-check.md) and reports to the owner.

## Acceptance criteria

- A scheduled task starts a new cloud session on this repo each Sunday and runs the skill from start to finish.
- When something needs the owner, the report says so in its first line, and the owner gets one notification. Otherwise there's no notification.
- `.claude/workflow.md` says how the weekly check works, how to start it by hand, and how to pause it.
- **By hand**, before the schedule is turned on: the owner says when to start it.
- **After merging:** the owner reads the first scheduled run's report. It says whether each part worked: testing, merging, the deploy and the notification. It says "not tried" for a part that wasn't needed.

## Open questions

- What time on Sunday should it run? Recommended: late afternoon UK time, so the owner is likely to be around to answer if a page looks different.
