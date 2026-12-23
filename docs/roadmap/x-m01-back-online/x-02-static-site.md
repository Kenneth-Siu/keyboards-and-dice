# Turn it into a static site on current packages

Replace the old build tool and server with a build that turns every page into its own HTML file. The site can then be hosted as plain files, on packages that still get security fixes. Visitors see no difference.

## Acceptance criteria

**The pages**

- The build writes one HTML file for each of these 17 pages, with the page's content and title already in it:
  - `/` and `/about`
  - `/stc`, `/stc/card-image-gallery`, `/stc/faq`, `/stc/downloads`, `/stc/rankings`, `/stc/archetypes` and `/stc/print-and-play`
  - `/twoa`, `/twoa/investigators` and `/twoa/downloads`
  - `/darkham`, `/darkham/player-cards`, `/darkham/downloads`, `/darkham/print-and-play-player` and `/darkham/print-and-play-scenario`
- Each page is a folder with an `index.html` in it, such as `about/index.html`, so its address works with and without a slash at the end when the files are on GitHub Pages.
- `/darkham/print-and-play-scenario?players=2` still prints the supply cards for two players, and four with no number. The page reads the number while it renders today, but a built file can't know it. So the file holds four players, and the page applies the number after it loads.
- The build writes the "Page Not Found" page as `404.html`. GitHub Pages shows that file for any address that doesn't exist, and answers with a 404. Today's server answers 200, which tells search engines the page is real.
- The "Page Not Found" page looks the same at every address: the main menu with nothing highlighted, and no project menu below it. Today it shows the menu of the project the address is in, but GitHub Pages has one 404 page for the whole site. This is an accepted exception to the next criterion.
- Each page looks the same as before, and works the same, on a phone-sized and a desktop-sized screen. Screenshots of the old site, taken before any change, are compared with the new one. Any difference is fixed, or listed in the pull request with its reason.
- The browser console shows no errors on any page.
- The icons and `robots.txt` still load.
- The Cockatrice file has a fixed address that stays the same when its contents change, such as `/spaceTheConvergence.xml`, and `/stc/downloads` links to it. The old address isn't kept: the build made it up, and it changed whenever the file did, so it was never a lasting link.
- One setting holds the path the site is served from. Building it for `/` or for `/keyboards-and-dice/` gives working links, images and icons either way. [The deploy step](x-03-deploy-to-github-pages.md) needs both.

**The code**

- It runs on the current stable React, and on React Router too if the first choice below is used. It runs on a current long-term support version of Node, pinned in one file that both the owner's computer and GitHub Actions read. npm's version is pinned too.
- Razzle, Express and their settings are gone, with the leftover login code: `src/server.js`, `src/backend/`, the user details in `src/client.js`, and `src/frontend/api/` and `src/frontend/helpers/`, which nothing uses. So are `Procfile` and `sandbox.config.json`, which only served the old setup.
- `package.json` lists only packages the site uses.
- `npm audit` shows no high or critical problems, or the pull request explains each one that's left.

**The checks**

- There are commands to format the code, to lint it, to run the tests and to build the site. "Checks" in the root `CLAUDE.md` gives them in place of today's, and it's the only place that does.
- The first format of the whole site is its own commit, so the real changes can be read without it.
- A test renders all 17 pages and the 404 page.
- The Claude setup matches the new tools: the places that name Razzle or this step are updated.

## Additional information

- **The old site still built and ran before this step,** with the Node 14 commands [then in "Checks"](https://github.com/Kenneth-Siu/keyboards-and-dice/blob/820148d/CLAUDE.md#checks) in the root `CLAUDE.md`. That was checked on 22 December 2026, and all 17 pages loaded. Take the screenshots before removing it.
- **The cloud environment is set up straight after this step,** as a separate job, because this step decides what a session has to install. It isn't part of this step's work. The pull request lists what a fresh machine needs: the Node version, the install command and anything the checks download.
- **Why Razzle goes in this step:** its last stable release is 4.2.18, and its last commit was in October 2022. It looks unmaintained, and it holds back every other upgrade.
- **First choice to replace it:** React Router's framework mode, which is built on Vite, with `ssr: false` and `prerender`. Its docs say it writes an HTML file per page with no server, and it keeps the React pages mostly as they are.
- **Second choice:** Astro with its React integration. It suits sites like this and documents serving from a path on GitHub Pages, but the pages need more restructuring.
- **Try the first choice before committing to it.** Its docs on writing pages to HTML don't cover three things this site needs: plain JavaScript, a path such as `/keyboards-and-dice/`, and a real 404 page on GitHub Pages. If one fails, use the second choice and record why in the [changelog](../changelog/).
- **Things the build does today that the new one needs told about:** SVG files are imported as React components, styles are SCSS, and small images are written into the page itself.
- **A random quote** on `/stc` is picked in the browser after the page loads, so it doesn't cause a difference between the HTML and the page. Leave it out of the screenshot comparison.
- **Titles** are written as `<title>` inside each page component. React 19 moves them to the page's `<head>` in the browser. In a built file it only does that when it renders the whole document, so check that each file has its title in the `<head>`.
- **The size of the problem today:** `npm audit` reports about 150 known problems, 17 of them critical and 61 high. Most are in build tools, not in code visitors run.
- **Packages nothing imports:** `@dnd-kit/*`, `copy-to-clipboard`, `react-icons` and `uuid`. `lodash` is used once, to pick the random quote.
- **Card image names** have spaces, accents and apostrophes in them, such as `Reynauld-de-Châtillon-Front-Face.jpg`. Check that these load from the built site.
