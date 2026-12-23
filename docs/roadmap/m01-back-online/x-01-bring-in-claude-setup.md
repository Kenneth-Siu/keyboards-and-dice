# Bring in the Claude setup and roadmap

Set up how Claude works on this site, and write the plan for bringing it back.

## Acceptance criteria

- The root `CLAUDE.md` says what the site is, how to check a change and how work reaches `main`.
- `.claude/` holds the skills, reviewer agents, output style and plan format check, all describing this site. Anything they name either exists here or links to the step that adds it.
- The decision-maker's memory starts empty. It learns from decisions made in this repo.
- Nothing in the setup says anything about the owner or their other projects, because this repo is public.
- The roadmap has M1 and M2 planned in full, M3 as a title, and a backlog.
- No site code or package changes.

## Additional information

- Path-scoped rules (`.claude/rules/`) are left out: the site is small enough for the root `CLAUDE.md` to hold every rule.
- The cloud environment isn't set up yet. That's done separately, straight after [the static site step](x-02-static-site.md), which decides what a session has to install.
