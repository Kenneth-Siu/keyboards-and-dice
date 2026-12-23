# Deploy to GitHub Pages

Put the site online at `https://kenneth-siu.github.io/keyboards-and-dice/`, and publish it again on every push to `main`.

## Acceptance criteria

- **After merging:** a push to `main` runs every check in "Checks" in the root `CLAUDE.md`, then builds the site and publishes it. If a check fails, nothing is published and the old version stays up.
- A pull request into `main` runs the same checks and builds the site, but publishes nothing. The result shows on the pull request, and these runs don't hold up a deploy.
- One deploy runs at a time. A newer push waits for it, rather than stopping it partway through.
- **After merging:** the workflow can also be started by hand.
- The workflow has only the permissions that publishing to Pages needs, and uses no stored keys.
- **After merging:** all 17 pages work on the published site, with their images, links, icons and downloads. Each address works with and without a slash at the end, when typed in, refreshed or reached by a link. `/darkham/print-and-play-scenario?players=2` prints the supply cards for two players. An address that doesn't exist shows the "Page Not Found" page and answers with a 404.
- Search engines are told that `www.keyboardsanddice.com` is the real address, so the temporary one doesn't end up in search results. That stays right after [the domain step](x-04-move-the-domain.md), so nothing has to be removed then.
- The root `CLAUDE.md` says the site is online, where, and that a push to `main` publishes it.
- The site is built with the `SITE_PATH` environment variable from [the static site step](x-02-static-site.md) set to `/keyboards-and-dice/`, and [the domain step](x-04-move-the-domain.md) changes that one setting. Moving the domain in this step instead would leave no chance to check the site online first. This was the recommended answer, taken without asking the owner.
- The home page says "By day, I work in tech." and no longer mentions looking for work. The owner chose this. The rest of the bio, the About page included, waits for the "Refresh the bio" milestone.
- **By hand, before the pull request is merged (done):** in this repo on GitHub, open Settings, then Pages, and set Source to "GitHub Actions". Without it, the first deploy fails.

## Additional information

- GitHub Pages is free for a public repo. It allows sites up to 1 GB, and suggests a limit of 100 GB of traffic a month. The site is about 52 MB today, nearly all images.
- The files to publish are in `build/client` after `npm run build`. `.nvmrc` holds the Node version for GitHub Actions to read.
- Firebase Hosting was ruled out, because its free plan allows only about 10 GB of traffic a month. Hosting has to stay free.
