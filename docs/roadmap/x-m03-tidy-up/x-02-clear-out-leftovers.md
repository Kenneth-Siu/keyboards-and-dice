# Clear out leftovers

Remove the files, code and settings that nothing uses any more, so the repo holds only what the site needs and the originals it was made from.

## Acceptance criteria

- These unused files are gone:
  - `src/test.txt`, which is a copy of the listing in `src/shared/PlayerCards.txt`;
  - in `data/`: `draftSplash.jpg`, `loginSplash.jpg`, `404Splash.jpg`, `printAndPlaySplash.jpg`, `stcSplash.jpg`, `1024AppLogo.png`, `googleAppLogo.png`, `blobs.svg`, and the Discord, Facebook, GitHub and Google icons;
  - `data/twoa/NeuralEMP.jpg`;
  - in `data/Darkham/`: `The-Shadow.jpg`, `Troubling-Memories-Front-Face.jpg`, `Setting-Sun-Front-Face.jpg`, `Moirai-Shroud-Front-Face.jpg`, `Happier-Times-Front-Face.jpg` and `Under-Torchlight-(v.-I)-Front-Face.jpg`.
- Anything that looks like an original stays, because the owner may need it again:
  - `data/saved-cards.cardconjurer`, `data/kndLogo_inkscape.svg` and `data/cardPlaceholder.pdn`;
  - the three `data/magic-*` folders;
  - `PlayerCards.txt`, `EncounterSetCards.txt` and `ScenarioCards.txt` in `src/shared/`.
- `data/Darkham/Collected-Front-Face - Copy.jpg` and `- Copy (2).jpg` are renamed, to names that say they're different pictures. The Darkham Horror page still shows both.
- Each Arkham Horror card's name is in one list, which the two galleries, the two campaigns' home pages and the site's home page use. Today each page types the names beside the pictures.
- Code that nothing uses is gone, such as `getCard` in `src/shared/cardList.js` and the `basePower` that `src/shared/Card.js` works out for each card.
- Each page's component is named after its page. Today the components for the Space the Convergence print page and archetypes page are both called `Rankings`, the Darkham Horror gallery's is called `Darkham`, and the Worlds of Android gallery's is called `Investigators`.
- The site has no setting for its path, because it's always served from `/`. That covers `SITE_PATH` in the workflow and the root `CLAUDE.md`, `sitePath.js` and its test, `movePagesToTopFolder` in `react-router.config.js`, and the second build in `src/build.test.js`.
- Every page looks and works as it did before.

## Additional information

- **Check each file again before deleting it, by its full path.** A file with the same name, in another folder or on the image site, may be in use.
- **Two of the `data/magic-*` folders make files the site uses.** "Rules for the whole site" in the root [CLAUDE.md](../../../CLAUDE.md) says which. The site doesn't use the third, `data/magic-card-conjurer.mse-export-template/`.
- **The three listings are what the Darkham Horror card list was made from.** Comments at the top of `src/shared/darkhamCardList.js` say how.
- **The setting for the path was only needed at the site's temporary address,** which ended in `/keyboards-and-dice/`, before [the domain step](../x-m01-back-online/x-04-move-the-domain.md).
- **One list of names helps later ideas.** Search, filters and opening a card at full size would each need it.
