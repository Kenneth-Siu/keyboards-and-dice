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

## Bugs

- **`open-pr` doesn't notice when no branch is checked out.** A cloud session can start that way. `git branch --show-current` then prints nothing, and the skill stops only for `main`, so it has no branch name to push. It should make a branch with `git switch -c`, as step 1 of the `security-check` skill does. It's in `.claude/skills/open-pr/SKILL.md`, in the check before "How to run it".

## Ideas

- **Search and filters in the card galleries.** Search by a card's name or words, and filter the two Arkham Horror galleries, which have no filters today. The Space the Convergence gallery already filters by colour and rarity.
- **Open a card at full size** from a gallery, with its name, and a link that can be shared.
- **Links to single questions in the rules FAQ,** so someone can share one answer.
- **Ordinary package updates.** Raise package versions now and then, so the site doesn't fall years behind again. [M4](m04-secure-packages/) covers only security fixes.

## Questions

- **Does `https://` work on the bare domain yet?** GitHub now sends every `http://` address on `keyboardsanddice.com` to the same page on `www.keyboardsanddice.com`. On 23 December 2026, `https://keyboardsanddice.com` still showed a security warning, because GitHub hadn't made its certificate. Open `https://keyboardsanddice.com/stc`: once it goes to the right page, remove this question.
- **Show the token cards?** `data/cardImages/tokens/` has pictures of 12 token cards the gallery doesn't show, such as `Soldier.jpg` and `Mech.jpg`.
