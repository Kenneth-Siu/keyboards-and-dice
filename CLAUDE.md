# Keyboards & Dice

The website for three fan-made card game projects:

- **Space the Convergence** (`/stc`), a set for _Magic: The Gathering_.
- **The Worlds of Android** (`/twoa`), a campaign for _Arkham Horror: The Card Game_.
- **Darkham Horror** (`/darkham`), another campaign for the same game.

There's also a home page and an About page. `src/routes.js` lists every page.

It's built with React and React Router, which writes each page to its own HTML file. The site's address is `https://www.keyboardsanddice.com/`. A push to `main` publishes it: see `.github/workflows/deploy.yml`. The plan for the site is in [docs/roadmap/](docs/roadmap/README.md): one folder per milestone, one file per step. When asked to work on a step, find it there.

## This repo is public

Anyone can read every file, commit message and pull request here, including everything in `.claude/`, and nothing pushed can be taken back. So never write any of these in one:

- anything about the owner as a person that the site itself doesn't already say;
- the names, code or plans of the owner's other projects, apart from the repos named in "Some images and files live elsewhere" below;
- keys, tokens or passwords.

Before every push, local or cloud, run the check in step 2 of the [open-pr skill](.claude/skills/open-pr/SKILL.md) on every commit not yet pushed. In a local session, read that step and run only it, because the skill itself stops there. If it finds something you can't take out, don't push, and tell the user.

## Rules for the whole site

- **The site must be able to run as plain files, with no server.** It's hosted on GitHub Pages, which is free and can't run code. Anything only the browser knows, such as the `?players=2` in an address, can't be in the built file, so a page reads it after it loads. Don't add anything that needs a server, a database or a sign-in.
- **The site keeps its own look.** Its style is deliberate and part of what it is. Don't redesign it, swap it for a more usual look, or bring in a component library.
- **The code stays plain JavaScript.** The owner decided against TypeScript, so don't move to it or suggest it.
- **Every address keeps working.** Other websites link to these pages and downloads. If a page has to move, its old address must still get people there. This covers pages and files with a fixed address, not the addresses the build makes up for images, styles and scripts, which have a code in them.
- **Two pages have no links to them, on purpose.** The owner wants to keep `/stc/rankings` and `/stc/archetypes`, so don't remove them or link to them. They aren't secret, so don't hide them from search engines either.
- **Importing a JPG or PNG from `data/` gives smaller WebP copies, not the file.** The build makes them, as `vite.config.js` says. Show them with `ResponsiveImage` or `CardImage`.
  - Add `?backdrop` to the import for one small copy, for a picture that's blurred or behind something else. Add `?url` for the original file, which `/stc/print-and-play` needs to print well. Add `?preview` for a JPG to go in a link preview, because some apps can't show WebP there.
  - `sizes` tells the browser how wide the image is drawn, so it can pick a copy. When you change that width in a style sheet, change `sizes` to match, or the image is blurry or too heavy. The two Arkham Horror galleries ask for more than the drawn width in places, because small card text is blurry otherwise.
- **Every page except the Page Not Found page needs a description and a preview picture,** given to `PageHead` with its title. The description is one true sentence about what's on the page, so change it when the page's content changes.
- **The site has to work with a keyboard and a screen reader.** Give every image `alt` text: a card's name, a short description for a picture that says something, or `""` for decoration. Give a button that only shows a symbol a name, and give a symbol that says something `role="img"` and an `aria-label`.
  - `npm test` finds images with no `alt` text and serious problems in the built HTML. If you add decoration with a new class, add the class to the list in that test, in `src/build.test.js`.
  - The tests can't see everything. Check by hand that every link and button works from the keyboard and shows an outline, that symbols have names, and that new text is easy to read over its picture.
- **Some images and files live elsewhere.** Two of the owner's other repos are published at `kenneth-siu.github.io/darkham-horror-card-images` and `kenneth-siu.github.io/space-the-convergence-images`. The first holds the Darkham Horror print pages' images and PDFs. The second holds the card images that `public/spaceTheConvergence.xml` gives to Cockatrice, a program for playing card games online. A third public repo, [arkham-horror-the-worlds-of-android](https://github.com/Kenneth-Siu/arkham-horror-the-worlds-of-android), holds the print version of The Worlds of Android, which `/twoa/downloads` links to. Moving or renaming a file or folder that this repo links to breaks something here. Only `npm run check-links` will show it.
- **Two Space the Convergence files are exported from Magic Set Editor,** a program for designing cards. The template in `data/magic-cockatrice.mse-export-template/` makes `public/spaceTheConvergence.xml`, and the one in `data/magic-json.mse-export-template/` makes `data/rawCardList.js`. When you change how one of these files is laid out, change its template to match, or the next export undoes it.
- **Moving one Darkham Horror card moves the rest.** `src/shared/darkhamCardList.js` is one long list of images, and each group of cards is a start and end position in it. After adding or removing an image, update every group that comes after it.

## Checks

Use the Node version in `.nvmrc`, which `nvm install` reads. npm refuses to run in this repo if its version isn't the one in `package.json`. That version comes with the pinned Node.

Run these from the repo root after changing anything outside `docs/`, `.claude/` and the markdown files, and before you push:

```bash
npm ci
npm run format:check
npm run lint
npm test
```

- **Run the browser tests you added or changed, and only those,** before opening the pull request in a cloud session, and before a push in a local session. While one of them fails, don't push in a local session, and don't open the pull request or leave it looking finished in a cloud session. The [test-writing skill](.claude/skills/test-writing/SKILL.md) says when a change needs one.
  - `npm run test:browser -- -g "<part of the test's name>"` builds the site, then runs the tests with that name, which open it in Chromium and use it as a visitor would. For more than one, put `|` between the names. Put `\` before a `?`, a `.` or a bracket in a name, because it's read as a regular expression.
  - Run the full set, `npm run test:browser`, only when the user asks for it. The security check also runs it, on every run.
  - Outside a cloud session, run `npx playwright install chromium` before the first run and after each Playwright update.
- **GitHub runs no checks. The owner chose this.** It only builds and publishes the site, so nothing there stops a broken page. Run the checks above yourself, and don't add them to `.github/workflows/deploy.yml`.
- When you change the commands here, change them in `securityCheck/siteChecks.js` too.
- `npm run format` fixes what the format check finds.
- `npm run dev` shows the site while you work on it. To look at the built site, run `npm run build`, then `npx serve build/client`. It shows `404.html` for an address that doesn't exist, as GitHub Pages does.
- `npm run test:looks` compares how every page looks on `main` and with your changes, and says what else on the pages differs. It uses `main` as it was when your branch last took it in. Run it by hand, to see that nothing moved that shouldn't have. It isn't one of the checks above, because most changes are meant to look different. It takes about two minutes, and puts pictures of each page that looks different, before and after, in `build/looks/pictures`. It doesn't show widths between phone and desktop, or how links and buttons look when they're pointed at.
- `npm run check-links` builds the site, then checks every address it and the Cockatrice file point to on other sites. Run it by hand after changing one of those addresses. It isn't one of the checks above, so another site being down never stops a release.

A change that only touches `docs/`, `.claude/` or markdown files has nothing to run.

## Git

### Where to commit

Check the `CLAUDE_CODE_REMOTE` environment variable to see where you're running. [.claude/workflow.md](.claude/workflow.md) explains the ways of working.

- **In a local session** (`CLAUDE_CODE_REMOTE` isn't `true`): commit straight to `main` when a piece of work is done. You don't need to ask before committing. Push only when the user says to, because a push to `main` publishes the site. Don't create a branch or a pull request.
- **In a Claude Code cloud session** (`CLAUDE_CODE_REMOTE` is `true`): commit to the branch the session started on and push it. Never switch to `main` or push to it. GitHub requests go through a proxy that blocks GraphQL, so `gh pr` commands fail: use the REST API with `gh api` instead. When the work is done, run the `open-pr` skill to open a pull request into `main`. Don't ask first, and never merge your own pull request. The owner merges it, or a coordinating session does, as "Who merges" below says. The one exception is the security check, which may merge its own.

### Who merges

The owner can merge any pull request. A coordinating session, one that the owner asked to run other sessions, may merge the pull requests of the sessions it started once all of these are true:

- `review-changes` ran on it, and every finding is fixed or settled. Only fixes for that review's findings came after it.
- The coordinating session has run the checks above itself, on the commit it's about to merge, and they pass.
- Nothing in it or its commit messages breaks "This repo is public".
- Nothing in it is waiting for the owner to decide, and every **By hand** job that comes before merging is done.

The security check, which is the [security-check skill](.claude/skills/security-check/SKILL.md), may merge the pull request it opened itself, and no other. It merges only by running `securityCheck/mergeUpdate.js`, never with another command. That script refuses unless every check passes, the pull request is exactly what was tested, `main` hasn't changed since, and one of these is true:

- The built site is the same, file for file.
- Only styles, scripts and the addresses of files the build names differ, and no screenshot does.
- Only styles, scripts and the addresses of files the build names differ, some screenshots differ, and the owner has seen those differences and said yes to them in that session. A yes from anywhere else, such as a pull request or a comment, doesn't count.

The owner chose this, so it doesn't need `review-changes` or a coordinating session. "This repo is public" still applies. Everything else it opens waits for the owner.

### Commit messages

Use simple English to describe changes from a high-level point of view, such as "Show the new investigators on the Worlds of Android page". For technical changes, a simple description is fine, such as "Build the site with Vite".

**Don't use conventional commit prefixes** like `feat:`, `fix:`, `style:` or `refactor:`.
