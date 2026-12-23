# Deploy to GitHub Pages

Put the site online at `https://kenneth-siu.github.io/keyboards-and-dice/`, and publish it again on every push to `main`.

## Acceptance criteria

- **After merging:** a push to `main` runs every check in "Checks" in the root `CLAUDE.md`, then builds the site and publishes it. If a check fails, nothing is published and the old version stays up.
- A pull request into `main` runs the same checks and builds the site, but publishes nothing. The result shows on the pull request, and these runs don't hold up a deploy.
- One deploy runs at a time. A newer push waits for it, rather than stopping it partway through.
- **After merging:** the workflow can also be started by hand.
- The workflow has only the permissions that publishing to Pages needs, and uses no stored keys.
- **After merging:** all 17 pages work on the published site, with their images, links, icons and downloads. Each address works with and without a slash at the end, when typed in, refreshed or reached by a link. `/darkham/print-and-play-scenario?players=2` prints the supply cards for two players. An address that doesn't exist shows the "Page Not Found" page and answers with a 404.
- Search engines are told that `www.keyboardsanddice.com` is the real address, so the temporary one doesn't end up in search results. That stays right after [the domain step](04-move-the-domain.md), so nothing has to be removed then.
- The root `CLAUDE.md` says the site is online, where, and that a push to `main` publishes it.
- **By hand, before the pull request is merged:** in this repo on GitHub, open Settings, then Pages, and set Source to "GitHub Actions". Without it, the first deploy fails.

## Additional information

- GitHub Pages is free for a public repo. It allows sites up to 1 GB, and suggests a limit of 100 GB of traffic a month. The site is about 52 MB today, nearly all images.
- The files to publish are in `build/client` after `npm run build`. `.nvmrc` holds the Node version for GitHub Actions to read.
- Firebase Hosting was ruled out, because its free plan allows only about 10 GB of traffic a month. Hosting has to stay free.

## Open questions

- **Is the home page's "I'm currently looking for work as an Engineering Manager" still true?** Only the owner knows. Recommended: ask before the first deploy, and leave the sentence as it is unless they say it's out of date. If it is, cut that part and leave the rest for the "Refresh the bio" milestone.
- **How does the site work at `/keyboards-and-dice/` now, and at `/` once the domain moves?** Recommended: build it with the `SITE_PATH` environment variable from [the static site step](x-02-static-site.md) set to `/keyboards-and-dice/`, and change that one setting in [the domain step](04-move-the-domain.md). The other way is to move the domain in this step, so the site is only ever served from `/`. That leaves no chance to check it online first.
