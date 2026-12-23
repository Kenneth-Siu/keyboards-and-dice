# 2026-12-23: Link previews use JPG pictures, and the tests check accessibility

[The descriptions and accessibility step](../x-m02-up-to-date/x-03-descriptions-and-accessibility.md) was built before [the links and downloads step](../x-m02-up-to-date/x-02-links-and-downloads.md), because that one is waiting for the owner's answers. The numbers haven't changed.

These choices were made while building it, without asking the owner:

- **Link previews use JPG pictures.** The rest of the site uses WebP, but some apps that show previews can't read it.
- **On the Darkham Horror print pages, a location's unrevealed side is called "(back)",** such as "Abattoir (back)", rather than the title printed on it. Many locations share the title "Unexplored Room".
- **Each page's preview shows background art from the site.** The About page shows its green background, not the profile picture, because the owner hasn't yet said whether to keep that picture.
- **`npm test` runs `axe-core`,** a free accessibility checker that runs on the computer doing the tests. It can't see colours there, so contrast was checked in a real browser instead.
- **No picture was darkened.** The text over the pictures already met the contrast level the step asks for. Only the faded dash in the empty cells of the `/stc/rankings` table fell short, so it's brighter now.
