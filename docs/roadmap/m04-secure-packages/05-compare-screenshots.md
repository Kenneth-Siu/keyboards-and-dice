# Compare screenshots when the built site changes

When an update changes the site's built files, [the security check](x-04-merge-by-itself.md) compares how every page looks with the update and without it. It merges when nothing a visitor gets is different apart from the code behind the pages, and otherwise asks the owner.

## Acceptance criteria

- `npm run test:looks` takes a screenshot of every page, at phone and desktop widths, on `main` and with the changes, on the same machine. It also takes the filters switched on, an open archetype, the Page Not Found page, and the print pages as they'd print, with the scenario cards for two players.
- Each screenshot shows the whole page, even on the longest galleries, with all the site's own pictures loaded. Pictures from other addresses get the same stand-ins as in [the browser tests](x-01-browser-tests.md), because the check runs with no internet.
- Anything random, such as the quote on `/stc`, is the same in every screenshot.
- It first compares `main` with itself. If those screenshots differ, it says the comparison can't be trusted, and doesn't blame the update.
- When the built files differ but every check passes, the security check merges the update only if no screenshot differs, and only styles, scripts and the addresses of files the build names have changed. Any other difference is left for the owner: words, links, descriptions, `alt` text, link previews, pictures, or files such as `spaceTheConvergence.xml`.
- When a screenshot differs, the session shows the owner only the ones that differ, before and after side by side with the changed part marked. It merges only after the owner says yes in that session.
- A yes covers only the differences shown. It never gets past a failed check or a version that's too new. If `main` has changed since, the update is tested again.
- A moved line, a changed colour and a changed link, put in on purpose, are all caught.
- The screenshots aren't kept in the repo.
- The root `CLAUDE.md` lists `npm run test:looks` under "Checks" as run by hand, and "Who merges" covers the two new cases: no screenshot differs, and the owner said yes.
- The `test-writing` skill says this comparison only shows what changed between two builds. Tests still don't check how anything looks.

## Additional information

- The command also helps with ordinary changes, to see that nothing else on the site moved.
- **What was tried on 26 December 2026:** a rough script took every page but the three print pages twice, at 390 px and 1280 px wide. Each pair was the same, and it all took about 20 seconds. The script made `/stc` show the same quote each time. The site itself still picks one at random. The print pages haven't been tried.
- **Known risk:** changed scripts can do something no screenshot shows. The 7-day wait and reading the packages' code make a harmful one less likely, but don't rule it out. The owner knows this, and chose to let the check merge in that case.
- The screenshots leave out widths between phone and desktop, and how links and buttons look when they're pointed at.
- Some pages are very long: `/stc/rankings` is about 38,700 px tall at 390 px wide. Chromium may not draw a picture that tall correctly, so check this first. Taking the page in parts would avoid it.
