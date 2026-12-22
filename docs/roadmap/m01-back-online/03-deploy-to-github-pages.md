# Deploy to GitHub Pages

Put the site online at `https://kenneth-siu.github.io/keyboards-and-dice/`, and publish it again on every push to `main`.

## Acceptance criteria

- A push to `main` runs every check in "Checks" in the root `CLAUDE.md`, then builds the site and publishes it. If a check fails, nothing is published and the old version stays up.
- One deploy runs at a time. A newer push waits for it, rather than stopping it partway through.
- The workflow can also be started by hand.
- The workflow has only the permissions that publishing to Pages needs, and uses no stored keys.
- All 17 pages work on the published site, with their images, links, icons and downloads. An address that doesn't exist shows the "Page Not Found" page and answers with a 404.
- Search engines are told that `www.keyboardsanddice.com` is the real address, so the temporary one doesn't end up in search results.
- The root `CLAUDE.md` says the site is online, where, and that a push to `main` publishes it.
- **By hand, before the pull request is merged:** in this repo on GitHub, open Settings, then Pages, and set Source to "GitHub Actions". Without it, the first deploy fails.

## Additional information

- GitHub Pages is free for a public repo. It allows sites up to 1 GB, and suggests a limit of 100 GB of traffic a month. The site is about 52 MB today, nearly all images.
- Firebase Hosting was ruled out, because its free plan allows only about 10 GB of traffic a month. Hosting has to stay free.

## Open questions

- **How does the site work at `/keyboards-and-dice/` now, and at `/` once the domain moves?** Recommended: build it with the path setting from [the static site step](02-static-site.md) set to `/keyboards-and-dice/`, and change that one setting in [the domain step](04-move-the-domain.md). The other way is to move the domain in this step, so the site is only ever served from `/`. That leaves no chance to check it online first.
