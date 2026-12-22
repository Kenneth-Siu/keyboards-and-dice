# Keyboards & Dice

The website for three fan-made card game projects:

- **Space the Convergence** (`/stc`), a set for _Magic: The Gathering_.
- **The Worlds of Android** (`/twoa`), a campaign for _Arkham Horror: The Card Game_.
- **Darkham Horror** (`/darkham`), another campaign for the same game.

There's also a home page and an About page. `src/frontend/pages/App.js` lists every page.

It's built with React 16 and Razzle 4, which are old, and the site isn't online: its old hosting is switched off. The plan to bring it back is in [docs/roadmap/](docs/roadmap/README.md): one folder per milestone, one file per step. When asked to work on a step, find it there.

## This repo is public

Anyone can read every file, commit message and pull request here, including everything in `.claude/`, and nothing pushed can be taken back. So never write any of these in one:

- anything about the owner as a person that the site itself doesn't already say;
- the names, code or plans of the owner's other projects, apart from the two image sites below;
- keys, tokens or passwords.

Before every push, local or cloud, run the check in step 2 of the [open-pr skill](.claude/skills/open-pr/SKILL.md) on every commit not yet pushed. In a local session, read that step and run only it, because the skill itself stops there. If it finds something you can't take out, don't push, and tell the user.

## Rules for the whole site

- **The site must be able to run as plain files, with no server.** It's going to be hosted on GitHub Pages, which is free and can't run code. The Express server in `src/server.js` only turns pages into HTML, and [the static site step](docs/roadmap/m01-back-online/02-static-site.md) removes it. Don't add anything that needs a server, a database or a sign-in.
- **The site keeps its own look.** Its style is deliberate and part of what it is. Don't redesign it, swap it for a more usual look, or bring in a component library.
- **The code stays plain JavaScript.** The owner decided against TypeScript, so don't move to it or suggest it.
- **Every address keeps working.** Other websites link to these pages and downloads. If a page has to move, its old address must still get people there. This covers pages and files with a fixed address, not the addresses the build makes up for images, styles and scripts, which have a code in them.
- **Some images live on other sites.** Two of the owner's other repos are published at `kenneth-siu.github.io/darkham-horror-card-images` and `kenneth-siu.github.io/space-the-convergence-images`. The first holds the Darkham Horror print pages' images and PDFs. The second holds the card images that `data/spaceTheConvergence.xml` gives to Cockatrice, a program for playing card games online. Renaming a file there breaks something here, and nothing in this repo will show it.
- **Moving one Darkham Horror card moves the rest.** `src/shared/darkhamCardList.js` is one long list of images, and each group of cards is a start and end position in it. After adding or removing an image, update every group that comes after it.

## Checks

The commands are Razzle's, and there's no formatter or linter. [The static site step](docs/roadmap/m01-back-online/02-static-site.md) replaces this section with the real checks. Until then, run these from the repo root after changing anything outside `docs/`, `.claude/` and the markdown files, and before you push:

```bash
npm ci
CI=true npm test
npx -y -p node@14 node node_modules/razzle/bin/razzle.js build --noninteractive
```

- `npm ci` warns that Node is the wrong version, because `package.json` asks for Node 14. The first two commands still work on Node 22.
- There's one test. It only checks that the home page renders.
- The build fails on Node 22, so the last command fetches Node 14 for it. To look at the result, run `npx -y -p node@14 node build/server.js` and open `http://localhost:3000`.

A change that only touches `docs/`, `.claude/` or markdown files has nothing to run.

## Git

### Where to commit

Check the `CLAUDE_CODE_REMOTE` environment variable to see where you're running. [.claude/workflow.md](.claude/workflow.md) explains the two ways of working.

- **In a local session** (`CLAUDE_CODE_REMOTE` isn't `true`): commit straight to `main` when a piece of work is done. You don't need to ask before committing. Push only when the user says to, because a push to `main` will publish the site once [the deploy step](docs/roadmap/m01-back-online/03-deploy-to-github-pages.md) is done. Don't create a branch or a pull request.
- **In a Claude Code cloud session** (`CLAUDE_CODE_REMOTE` is `true`): commit to the branch the session started on and push it. Never switch to `main` or push to it. GitHub requests go through a proxy that blocks GraphQL, so `gh pr` commands fail: use the REST API with `gh api` instead. When the work is done, run the `open-pr` skill to open a pull request into `main`. Don't ask first, and never merge it: the owner does that.

### Commit messages

Use simple English to describe changes from a high-level point of view, such as "Show the new investigators on the Worlds of Android page". For technical changes, a simple description is fine, such as "Build the site with Vite".

**Don't use conventional commit prefixes** like `feat:`, `fix:`, `style:` or `refactor:`.
