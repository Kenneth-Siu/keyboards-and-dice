# Fix the links and downloads

Make every link and download on the site lead somewhere useful.

## Acceptance criteria

- Every link to another site has been opened, and each dead one is fixed, replaced or removed.
- The downloads pages for Darkham Horror and The Worlds of Android offer only ways to play that work.
- The Cockatrice file still loads in the current version of Cockatrice, with its card images. The steps on `/stc/downloads` match what Cockatrice's menus say now.
- A command checks every address the site and the Cockatrice file point to, and lists the ones that fail. It's run by hand, not as part of the deploy, so another site being down never stops a release.

## Additional information

What was checked on 22 December 2026:

- **Both Steam mods are gone.** The Tabletop Simulator links on `/darkham/downloads` and `/twoa/downloads` open pages saying Steam removed the item for breaking its rules. For The Worlds of Android, that's the only way to play that the site offers.
- **The card images and PDFs on the owner's two image sites all load,** about 1,100 files.
- **Not checked:** the links to LinkedIn, Discord and Tabletop Simulator itself.

## Open questions

- **What should replace the two Steam mods?** The owner may be able to publish them again, or share the files another way. Recommended until then: take out the Tabletop Simulator sections, and say on `/twoa/downloads` that the campaign can't be downloaded at the moment.
- **Is the print version of The Worlds of Android still coming?** The page says "Coming soon, once it's out of beta", and that investigators are "coming soon" to the mod. Recommended: ask the owner, and remove both lines if there's no plan.
