# 2026-12-23: The Steam mods stay, and The Worlds of Android can be printed

[The links and downloads step](../x-m02-up-to-date/x-02-links-and-downloads.md) asked what should replace the two Tabletop Simulator mods, and whether a print version of The Worlds of Android was still coming. The owner answered both:

- **Nothing replaces the mods, because they were never removed.** The step had mistaken a hidden notice, which every Steam workshop page contains, for a real one. Both sections stay as they are, and the [backlog](../backlog.md) has a note to look at their wording later.
- **The print version already exists,** in another of the owner's public repos. `/twoa/downloads` now links to it.

These choices were made while building the step, without asking the owner:

- **The guide and minis are direct downloads, and the cards are links to lists of files on GitHub.** There are too many card files to link to each one.
- **`npm run check-links` checks the links,** and lists the ones it can't judge for someone to open. It asks Steam's own check about a mod, rather than reading the mod's page.
- **The Cockatrice steps no longer say to restart it,** because it now reloads its cards by itself.
