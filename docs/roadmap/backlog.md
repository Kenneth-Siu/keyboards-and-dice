# Backlog

Features, known bugs and small jobs that don't belong to a milestone yet. Add each one as a bullet saying what it is, and where if it's a bug.

## Waiting on the owner

- **Refresh the bio,** a milestone of its own in [README.md](README.md). It starts when the owner knows what they want the About page, and the About section on the home page, to say. Notes for then:
  - The home page now says only "By day, I work in tech." about work. The About page still says "I'm moving toward engineering management".
  - The About page has the typo "I grew up solve puzzles".
  - The About page says "9+ years of experience", which goes out of date each year. A start year wouldn't.
  - The words are in `src/frontend/pages/about/About.jsx` and the last section of `src/frontend/pages/home/Home.jsx`. Both places need to agree.
  - The owner reads the final words before they're published.
  - The owner confirms they still want to show the profile picture and the LinkedIn, GitHub and Discord links. If the picture stays, it can also be the About page's link preview, which shows the green background for now.

- **Look at the two Tabletop Simulator mods again.** They're still on Steam, but the wording on `/darkham/downloads` and `/twoa/downloads` may be out of date. Check these with the owner:
  - `/twoa/downloads` says the mod doesn't have the investigators yet, and that they're "coming soon".
  - Both pages ask for the _Arkham Super Complete Edition_ mod, and say it's no longer on Steam Workshop. They don't say where else to get it.

## Ideas

- **Search and filters in the card galleries.** Search by a card's name or words, and filter the two Arkham Horror galleries, which have no filters today. The Space the Convergence gallery already filters by colour and rarity.
- **Open a card at full size** from a gallery, with its name, and a link that can be shared.
- **Links to single questions in the rules FAQ,** so someone can share one answer.
- **Automatic updates for packages.** Pull requests that raise package versions by themselves, with the checks run on each one, so the site doesn't fall years behind again.

## Bugs

- **A bad number of players breaks the Darkham Horror scenario print page.** `?players=abc`, `-1` or `1.5` shows an error instead of the cards, `0` leaves some supply cards out, and `5` prints supply cards for five players. Tests marked `it.fails` in `src/pages.test.jsx` cover it. Anything but a whole number from one to four should count as four, as no number does today. It's in `src/frontend/pages/darkham/printAndPlay/PrintAndPlayScenario.jsx`.
- **The site's name is cut off in the main menu.** In a window about 1280 px wide, "Keyboards & Dice" wraps onto two lines and its bottom is cut off. The old site did the same. It's in `src/frontend/components/navBars/`.

## Small jobs

- **Clear out files nothing uses.** None of these is used by any code: `src/test.txt`, `data/draftSplash.jpg`, `data/loginSplash.jpg`, `data/404Splash.jpg`, `data/printAndPlaySplash.jpg`, `data/stcSplash.jpg`, `data/1024AppLogo.png`, `data/googleAppLogo.png`, `data/blobs.svg`, the Discord, Facebook, GitHub and Google icons in `data/`, `data/twoa/NeuralEMP.jpg`, and these in `data/Darkham/`: `The-Shadow.jpg`, `Troubling-Memories-Front-Face.jpg`, `Setting-Sun-Front-Face.jpg`, `Moirai-Shroud-Front-Face.jpg`, `Happier-Times-Front-Face.jpg` and `Under-Torchlight-(v.-I)-Front-Face.jpg`. Check again before deleting, by full path: a file with the same name on the image site may be in use. Two things to know:
  - `data/Darkham/Collected-Front-Face - Copy.jpg` and `- Copy (2).jpg` look like leftovers, but the Darkham Horror page shows both and they're different pictures. Rename them rather than deleting them.
  - `data/saved-cards.cardconjurer`, the three `data/magic-*` folders, `data/kndLogo_inkscape.svg` and `data/cardPlaceholder.pdn` aren't used by the site either, but they look like the originals the owner made things from. `src/shared/PlayerCards.txt`, `EncounterSetCards.txt` and `ScenarioCards.txt` aren't used by the site either. They're file listings the Darkham Horror card list was made from, and comments at the top of `src/shared/darkhamCardList.js` say how. Ask before deleting any.
- **Keep the Arkham Horror card names in one list.** The two galleries and the home pages each type them beside the pictures. Search, filters or opening a card at full size would need the list anyway.
- **Remove code nothing uses,** such as `getCard` in `src/shared/cardList.js` and the `basePower` that `src/shared/Card.js` works out for each card. They're left over from drafting, which is already gone.
- **Name each page's component after the page.** The components for the Space the Convergence print page and archetypes page are both called `Rankings`, and the Darkham Horror gallery's is called `Darkham`.
- **Remove the setting for the site's path.** The site only had to work from a folder such as `/keyboards-and-dice/` at its temporary address, before [the domain step](x-m01-back-online/x-04-move-the-domain.md). That covers `SITE_PATH` in the workflow and the root `CLAUDE.md`, `sitePath.js` and its test, `movePagesToTopFolder` in `react-router.config.js`, and the second build in `src/build.test.js`.

## Questions

- **Does `https://` work on the bare domain yet?** GitHub now sends every `http://` address on `keyboardsanddice.com` to the same page on `www.keyboardsanddice.com`. On 23 December 2026, `https://keyboardsanddice.com` still showed a security warning, because GitHub hadn't made its certificate. Open `https://keyboardsanddice.com/stc`: once it goes to the right page, remove this question.
- **Show the token cards?** `data/cardImages/tokens/` has pictures of 12 token cards the gallery doesn't show, such as `Soldier.jpg` and `Mech.jpg`.
