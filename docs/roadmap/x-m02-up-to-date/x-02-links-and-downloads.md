# Fix the links and downloads

Make every link and download on the site lead somewhere useful.

## Acceptance criteria

- Every link to another site has been opened, and each dead one is fixed, replaced or removed.
- The downloads pages for Darkham Horror and The Worlds of Android offer only ways to play that work.
- The Cockatrice file still loads in the current version of Cockatrice, with its card images. The steps on `/stc/downloads` match what Cockatrice's menus say now.
- A command checks every address the site and the Cockatrice file point to, and lists the ones that fail. It's run by hand, not as part of the deploy, so another site being down never stops a release.
- `/twoa/downloads` links to the campaign's print version, says what's in it and explains how to print it.
- **By hand, before or after merging:** on the About page, click the LinkedIn and Discord links, and check that each opens the right profile. LinkedIn refuses automatic checks, and Discord gives the same answer for people who don't exist.

## Additional information

- **Both Tabletop Simulator mods are still on Steam.** An earlier version of this step said Steam had removed them. That was wrong: every Steam workshop page contains a hidden notice saying so, whether or not it's true. The owner opened both pages, and Steam's own check of an item says both are public and not banned.
- **Both Tabletop Simulator sections stay as they are,** including "coming soon" about the investigators. The owner will look at the mods later, and the [backlog](../backlog.md) has a note for then.
- **The print version of The Worlds of Android is in another of the owner's repos,** last changed on 11 February 2026. The owner has confirmed its files are current. The page links straight to the campaign guide and minis, and to GitHub's list of files for each version of the cards.
- **What was checked on 23 December 2026:** `npm run check-links` found no dead links among about 1,100 addresses. It can't judge the LinkedIn and Discord links, so the owner clicked both that day and says they open the right profiles.
- **The Cockatrice file was tried in version 3.1.2,** built from its source on Linux. Following the steps on `/stc/downloads` loaded every card, and the card images appeared. It hasn't been tried on Windows or macOS.
- **The Cockatrice file comes from the export template in `data/magic-cockatrice.mse-export-template/`.** A fix to one needs the same fix in the other, or the next export undoes it.
