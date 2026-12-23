# 2026-12-23: The site is published from `main`, and three questions are answered

[The deploy step](../x-m01-back-online/x-03-deploy-to-github-pages.md) added the workflow that checks and publishes the site.

The owner answered two questions:

- **The home page no longer mentions looking for work.** It says "By day, I work in tech." The rest of the bio waits for the "Refresh the bio" milestone.
- **`/stc/rankings` and `/stc/archetypes` stay, with no links to them.** They aren't secret, so search engines can still list them. The root `CLAUDE.md` now says so, and the question is gone from the backlog.

One was settled by taking the step's recommendation, without asking the owner:

- **The site is served from `/keyboards-and-dice/` first.** The workflow sets `SITE_PATH`, and [the domain step](../x-m01-back-online/x-04-move-the-domain.md) changes it to `/`. That leaves time to check the site online before the domain moves.
