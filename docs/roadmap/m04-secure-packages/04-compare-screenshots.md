# Compare screenshots when the built site changes

When an update changes the site's built files, [the security check](03-security-check.md) compares how every page looks with the update and without it. It merges when nothing looks different, and otherwise shows the owner what changed.

## Acceptance criteria

- `npm run test:looks` takes a screenshot of every page, at phone and desktop widths, on `main` and with the changes, on the same machine. It also takes the filters switched on, an open archetype and a print page for two players.
- Each screenshot shows the whole page, even on the longest galleries, with every picture loaded.
- It first compares `main` with itself. If those screenshots differ, it says the comparison can't be trusted, and doesn't blame the update.
- When the built files differ but every check passes and no screenshot differs, the security check merges the update.
- When a screenshot differs, the session shows the owner only the ones that differ, before and after side by side with the changed part marked. It merges only after the owner says yes in that session.
- A yes covers only the differences shown. It never gets past a failed check or a version that's too new. If `main` has changed since, the update is tested again.
- A moved line and a changed color, put in on purpose, are both caught.
- The screenshots aren't kept in the repo.

## Additional information

- The command also helps with ordinary changes, to see that nothing else on the site moved.
- **What was tried on 26 December 2026:** a rough script took every page but the three print pages twice, at 390 px and 1280 px wide. Each pair was the same, and it all took about 20 seconds. The random quote on `/stc` was fixed to one quote.
- Some pages are very long: `/stc/rankings` is about 38,700 px tall at 390 px wide. Chromium may not draw a picture that tall correctly, so check this first. Taking the page in parts would avoid it.
