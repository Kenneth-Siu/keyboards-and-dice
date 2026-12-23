# claude/m02-lighter-images · 2026-12-23

Scope: uncommitted

## 2. Which images should be written into the built page so they load straight away, and which should wait for the visitor to scroll?

**Context:** When someone opens a page, the pictures already in view should start loading at once. Pictures further down can wait. "In view" differs by device: a desktop window at 1280x900 shows part of the home page's Worlds of Android section, and a phone doesn't. An image marked `lazy` has no address in the built HTML, so it can't start loading until the page's scripts run. The scripts then load everything within 400 pixels below the screen.

**Before this change:** `/` wrote every image's address into the HTML, so all 17 started at once. The Space the Convergence gallery, the rankings, the rules FAQ, both Arkham Horror galleries and the four mechanics cards on `/stc` used a lazy-loading package, so their cards already waited for the scripts.

**What this change does:** It makes the first images eager in some places: the home page's first section, eight gallery cards, the first FAQ card and the first two cards of each Arkham Horror gallery. It leaves others that are in view waiting.

**Issue:** The finding is real, and the step says "Images at the top load straight away". I opened the built pages with scripts off at nine window sizes. The waiting images in view match the reviewer's counts. The reviewer missed one: the second card on `/stc/faq` is in view at all six desktop window sizes I tried.

The harm is small while scripts work. On a simulated slow connection and slow processor, the browser asked for these images about 1.4 to 1.8 seconds late. The top of the page then finished at most 0.4 seconds later. If the scripts fail, these images never show.

**Call:** fix

**Kind:** product

**Proposed:** Load straight away what's in view on an ordinary phone or a laptop. Leave the rest waiting.

- **`/`:** remove `lazy` from the Worlds of Android section, which is its background and four cards.
- **`/stc`:** remove `lazy` from the first two mechanics cards, Time Paradox and Kushak Research Council.
- **`/stc/rankings`:** make the first eight cards eager, counted across the grade sections. After `grades`, add `const firstScreenCards = grades.flatMap((grade) => grade.cards).slice(0, CARDS_ON_FIRST_SCREEN)`, with the constant set to 8. Then pass `lazy={!firstScreenCards.includes(card)}`.
- **`/twoa/investigators` and `/darkham/player-cards`:** remove `lazy` from the third and fourth cards (`_14` and `_15`, and `_7` and `_8`).
- **`/stc/faq`:** remove `lazy` from the second card, Boardroom Keeper.
- **`/stc/card-image-gallery`:** keep the count at 8. At 1280x900 less than 60 pixels of the third row shows. At 1280x720, 1366x768 and 1536x864 none of it does. A count of 12 would add four cards that phones don't otherwise load on opening.

Very large monitors will still show a few images that wait for the scripts.

**Why:** The step asks for two things that pull against each other: images at the top load straight away, and visitors get "only the ones they're about to see". In practice they rarely clash, because the scripts already load everything within 400 pixels of the screen.

I built this version in a copy and measured it:

- **On a 390x844 phone:** the download on opening is the same to within 1 KB on every page except the FAQ, which grows from 294 to 330 KB.
- **On a small 360x640 phone:** `/` grows from 443 to 657 KB, against 2,737 KB before this work. `/stc` grows from 286 to 327 KB, and the FAQ from 294 to 330 KB.
- **On a 1280x900 desktop:** every page stays within about 1 KB.
- **Everywhere it applies:** the browser asks for the images in view at about 0.2 seconds instead of 1.6 to 2.

The page tests, lint and format check pass with it.

**Found while deciding:**
- Lighter images step: images at the top load straight away, and visitors get only what they're about to see — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:3`, `:8`
- The 400-pixel distance — `src/frontend/components/ResponsiveImage.jsx:3`
- The gallery's count of 8 — `src/frontend/pages/stc/cardImageGallery/CardImageGallery.jsx:32`, `:119`
- Trial in a copy outside the repo, 23 December 2026: nine window sizes with scripts off, then the old, current and proposed builds on a simulated slow connection — results given above
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (every past call was accepted without the user looking), the GitHub API (no PR for this branch)

**Agent confidence:** 80 — the step covers the principle directly, but where to draw the line is my judgement. Wanting even a sliver of the third gallery row covered would raise that count to 12. Caring most about small phones would leave the home page section waiting.

**From:** correctness and design, Medium, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 3. Should the print page's lookup of original card pictures move into `src/shared`, next to the lookup the other pages use, or stay in the print page?

**Context:** `/stc/print-and-play` prints all 273 Space the Convergence cards, so it needs the original pictures. The gallery and the rankings use smaller WebP copies. Each kind of picture needs its own lookup from a card's file name to an address.

**Before this change:** `data/rawCardList.js` imported all 273 pictures by name. Every page, the print page included, used that one list.

**What this change does:** `src/shared/cardList.js` looks up the smaller copies. `PrintAndPlay.jsx` looks up the originals. Each names the folder `data/cardImages` twice: once in the search pattern and once in the constant that builds the key.

**Issue:** The two files repeat the folder and the way a key is built. The reviewer says a missed edit would silently print blank cards. It wouldn't be silent: a test in this same change fails when the print page's lookup is wrong.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. The print page keeps its own lookup, and other pages still don't download the original addresses.

**Why:**
- The suggested fix moves the second lookup but doesn't remove it. Vite needs the pattern written out in full in each call, so there would still be two patterns naming the same folder.
- Merging both into one file would put the original addresses into the script the gallery and the rankings share, which is what the split avoids.
- The design rules say something only one page needs stays in that page's folder, and a shared piece needs two real users. Only the print page uses the originals.
- `one-fact-one-home` pulls the other way, because the folder's name is one fact. I put it second because the fix wouldn't give the folder one home, and a mismatch can't get past the tests.

**Found while deciding:**
- Trial in a copy outside the repo, 2026-12-23 — a wrong folder in the print page's key, or in its pattern, each failed the test "prints every copy of every Space the Convergence card from its original file, without waiting for scrolling". A wrong folder in `cardList.js` failed four page tests — `src/pages.test.jsx`, `src/shared/cardList.js:4`, `src/frontend/pages/stc/printAndPlay/PrintAndPlay.jsx:6`
- Vite's documentation, checked 2026-12-23 — every argument to `import.meta.glob` must be a literal, not a variable — https://vite.dev/guide/features.html
- Design rules `find-the-documented-home`, `second-consumer` and `one-fact-one-home` — `.claude/skills/code-design/SKILL.md`
- Lighter images step — the print page must print at today's quality or better — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, archive, backlog, git history. The branch has no PR.

**Agent confidence:** 70 — two design rules pull in opposite directions. A second page needing the originals, or a strict reading of `one-fact-one-home`, would change the call.

**From:** design, Medium, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 4. Should the build stop publishing the 12 token cards that no page shows, and if so, how?

**Context:** `data/cardImages/` holds 285 pictures. The gallery, rankings and print page show 273. The other 12 are token cards, which cards in the set can make. Whether to show them is an open question in the backlog.

**Before this change:** Each picture was imported by name, so the build published only the 273 that are used.

**What this change does:** The new lookups take every `.jpg` in the folder. Each token card now gets two WebP copies and its original published, and its addresses go into the scripts.

**Issue:** The site publishes 36 files, 1.3 MB, that no page shows. The three pages that list every card also download about 0.5 KB more script, which nobody would notice. Any picture later added to the folder would be published the same way.

**Call:** fix

**Kind:** engineering

**Proposed:** Move the 12 pictures to `data/cardImages/tokens/` with `git mv`. No code changes, because the pattern `*.jpg` doesn't look inside subfolders. Then update the backlog question, which stays open: "**Show the token cards?** `data/cardImages/tokens/` has pictures of 12 token cards the gallery doesn't show, such as `Soldier.jpg` and `Mech.jpg`." Visitors see no difference.

The 12 are `Assassin`, `Equipment`, `Kushak Propagator`, `Kushak Scion`, `Mech`, `Mech (Ingolf)`, `Mech (Neutron Flow)`, `Mutant`, `Police`, `Shaitan`, `Soldier` and `Wildschwein`.

**Why:** The step is about sending and publishing less, and this change adds the extra files. A subfolder is the smallest fix and says what the pictures are. Excluding them in the pattern would mean listing 12 names in two places. The originals stay in the repo, as the step asks, and the owner's question is left unanswered.

**Found while deciding:**
- Trial builds in a copy outside the repo, 2026-12-23 — moving the 12 took the build from 1,382 asset files to 1,346, and from 69.95 MB to 68.65 MB. The page tests still passed
- I compared the folder with the card list — 285 files, 273 used, none missing — `data/rawCardList.js`
- The pictures — the two I opened, `Soldier.jpg` and `Kushak Scion.jpg`, say "Token Creature" and are numbered 002/012 and 005/012, so the backlog no longer needs to say "they look like tokens"
- The Cockatrice file lists all 12 names. Its pictures come from another repo, so moving these doesn't affect it — `public/spaceTheConvergence.xml`
- Backlog question on showing the token cards — `docs/roadmap/backlog.md:40`
- Lighter images step — the originals stay in the repo — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, archive. The branch has no PR.

**Agent confidence:** 82 — nothing written covers this. The call would change if the owner decides to show the tokens now, or doesn't want these files moved.

**From:** correctness, design and docs, Low, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 5. Should the card placeholder picture be set once in the style sheet, as the original PNG, or stay a small WebP named on every card?

**Context:** While a card's picture loads, visitors see a grey placeholder card. It appears wherever `CardImage` is used: the card galleries, `/stc/rankings` and part of `/stc`. `CardImage.jsx` draws each card, and `CardImage.scss` styles it.

**Before this change:** A lazy-loading package showed the placeholder. The original 7,035-byte PNG was one shared file, and its address was in the page once per card.

**What this change does:** The placeholder is a background behind each card. The build makes a 2,322-byte WebP of it, still one shared file. `CardImage` puts its address in each card's `style`, and `CardImage.scss` sets its size.

**Issue:** The repetition is real, but costs almost nothing. The 273 copies are 21,840 characters of the 92,113-byte gallery page. Pages are sent compressed, and there they add only about 150 bytes. The suggested fix would make visitors download more overall, because the image plugin doesn't handle addresses in style sheets. The remaining point is tidiness: one background is set up in two files.

**Call:** leave

**Kind:** engineering

**Proposed:** Change nothing. Cards keep the small WebP placeholder, shared by every card. Visitors would see no difference either way.

**Why:**
- The step asks for modern formats on every page except the three print pages. The fix would put a PNG back on the galleries, the rankings and `/stc`.
- It would save about 150 bytes on the gallery page and add 4,713 bytes of placeholder.
- The step's note on the placeholder warns about copies of the picture itself in the page. That hasn't happened: only its short address repeats.
- Saving a hand-made WebP in `data/` would allow a tidy style sheet. But the step wants a command to make the smaller images from the originals.

**Found while deciding:**
- Lighter images step — modern format on all but the print pages, smaller images made by a command, and a warning about a copy of the placeholder per card — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:7`, `:14`, `:20`
- Measured on the built site, 2026-12-23 — with the repeated style removed, `/stc/card-image-gallery` goes from 9,410 to 9,252 bytes compressed, and `/stc/rankings` from 9,218 to 9,025 — `src/frontend/components/cardImages/CardImage.jsx:13`
- Trial build of the suggested fix, 2026-12-23 — it works, with no copies in the HTML, but the style sheet uses the 7,035-byte PNG. The gallery page is 9,259 bytes compressed
- Past call on the step's placeholder note — it was about copies of the picture, and left the choice to whoever builds the step. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 26
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the changelog entry for this step, git history, PR (none for this branch yet)

**Agent confidence:** 84 — the step's format rule and the measurements agree. A strong wish to keep all styling in style sheets would change it.

**From:** design, Low, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 7. Is the 320-pixel copy of each Space the Convergence card worth keeping, when the original is only 375 pixels wide?

**Context:** The browser picks a copy to suit the screen. On an ordinary desktop screen, `/stc`, the gallery, the rankings and the rules FAQ draw these cards 240 to 263 pixels wide, so the browser takes the 320 copy. In my checks, phones and sharper desktop screens took the 375 one.

**Before this change:** Every visitor got the original JPG, about 78 KB for a typical card.

**What this change does:** Each card gets a 320-pixel copy, about 29 KB, and a 375-pixel copy, about 36 KB.

**Issue:** The two sizes are close, so the smaller one might not earn its extra files and longer script.

**Call:** leave

**Kind:** product

**Proposed:** Keep 320 in the list of widths in `vite.config.js`. Nothing changes from what the diff does now.

**Why:** The saving on ordinary desktop screens is larger than the cost.
- **Saving:** about 7.5 KB a card. That's about 120 KB when the gallery opens, on top of today's 751 KB, and about 2 MB for someone who scrolls through every card.
- **Cost to visitors:** about 4 KB of compressed script, and only on the gallery, the rankings and the print page. The reviewer's 110 KB to 163 KB is before compression, and only about half of that growth comes from the 320 copies.
- **Cost to the site:** 285 more files, about 8 MB, of the 71 MB published. The build made all its images in 12 seconds.

The width was also chosen on purpose. The changelog says nothing goes below 320, because card text at 250 was visibly softer. The larger Arkham Horror cards use 320 too, so dropping it only for this set would need a separate rule.

**Found while deciding:**
- Built site opened in a browser at five screen setups, 2026-12-23 — ordinary desktop screens (1280 and 1920 wide) picked 320 for every card. Phones and a double-density desktop picked 375
- Trial build without 320, in a copy outside the repo, 2026-12-23 — the shared card script went from 34,970 to 31,071 bytes compressed. Three built pages load that script
- Sizes of all 285 pairs — on average 28.9 KB and 36.4 KB
- Changelog — no width below 320, and why. An agent made this choice without asking the owner — `docs/roadmap/changelog/2026-12-23-build-makes-smaller-images.md`
- Lighter images step — images should be close to the size they're drawn — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md`
- The widths — `vite.config.js:7`
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, archive, backlog. The branch has no PR.

**Agent confidence:** 80 — the step's "close to the size they're drawn" and the measurements agree. The call would change if the owner cares more about fewer published files than about downloads on ordinary desktop screens.

**From:** design, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 8. Should images further down a page still appear when scripts don't run, or when someone prints or saves the page before scrolling?

**Context:** Someone with JavaScript turned off, or whose scripts fail to load, sees only the images written into the HTML. Someone who prints or saves `/twoa` before scrolling is in the same position for the images further down.

**Before this change:** `/`, `/twoa`, `/darkham` and `/about` showed every image without scripts. The galleries, the rankings and the FAQ already left their cards out.

**What this change does:** On those four pages, images further down now need scripts too. Without them, missing images are 11 of 17 on `/`, 19 of 24 on `/twoa`, 11 of 16 on `/darkham` and 1 of 4 on `/about`.

**Issue:** The finding is real, and its counts are right. All the text, links and top images still show. What's lost is pictures of cards and the backgrounds of lower sections. Finding 2 cuts the home page's number from 11 to 6. The other three stay the same.

**Call:** fix

**Kind:** product

**Proposed:** Record it and leave the code alone. In `docs/roadmap/changelog/2026-12-23-build-makes-smaller-images.md`, extend the bullet about the site deciding when to load an image. Say that, as a result, images further down any page don't appear if scripts don't run, or if someone prints or saves the page before scrolling to them, and that `/stc/print-and-play` isn't affected. Visitors get what the current change gives them, plus finding 2's extra images.

**Why:** The step asks for images to wait until the visitor scrolls near them, and both other options cost something.

- **The browser's own `loading="lazy"`** would cover visitors with JavaScript off, because browsers ignore the setting then. But it loaded all 17 home page images on opening, which is what the step set out to stop.
- **`<noscript>` copies** would need care, because the home page and `/twoa` place cards by counting elements (`:nth-child`), so an extra element could move them. They'd also add roughly 350 characters for each waiting image, and the rankings page has 265 of those.

The step makes sure images aren't left out in one place only, `/stc/print-and-play`, and a test covers that. The main pages now behave as the galleries always have. The changelog note already lists choices made without asking the owner, so the cost belongs there, where they can overrule it.

**Found while deciding:**
- Lighter images step: images wait for scrolling, and only the print page must not leave any out — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:8`, `:11`
- Changelog note: lists choices made without asking the owner, including why the browser's own setting was turned down — `docs/roadmap/changelog/2026-12-23-build-makes-smaller-images.md:9`
- Browser documentation: `loading="lazy"` only delays images when JavaScript is on — https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#loading
- Cards placed by counting elements — `src/frontend/pages/home/Home.scss:185-227`, `src/frontend/pages/twoa/home/Home.scss:154-209`
- The three builds with scripts off, 23 December 2026: gave the counts above — `src/frontend/components/ResponsiveImage.jsx:30-31`
- Checked with nothing relevant: the root `CLAUDE.md` (says the site runs as plain files, but nothing about visitors without JavaScript), the backlog, `principles.md`, `context.md`, the archive, the GitHub API (no PR)

**Agent confidence:** 75 — nothing the owner wrote covers visitors without JavaScript. If they want the main pages to work without it, or to print whole, `<noscript>` copies on those four pages would be the fix.

**From:** correctness and design, Low, confidence 90

**User's call:** auto-accepted

**Learned:** no

## 10. Should the comment warning against `loading="lazy"` stay, now that a test fails if someone makes that change?

**Context:** Visitors never see this. `ResponsiveImage` shows almost every image on the site and decides when each one loads. Browsers have a built-in setting for that, `loading="lazy"`, which looks like an obvious way to simplify the component.

**Before this change:** The component didn't exist. A lazy-loading package did the job on some pages.

**What this change does:** It adds the component, with a one-line comment saying not to use the browser's setting because Chrome starts loading too far ahead.

**Issue:** The finding is real. I swapped in the browser's setting in a copy, and the test "loads a lazy image only once the visitor scrolls near it" failed. The failure shows which behaviour broke. It doesn't say that Chrome is the reason. The changelog does.

**Call:** fix

**Kind:** engineering

**Proposed:** Delete the comment. The test stays as it is, and the site doesn't change.

**Why:** Two lines in the `code-clarity` skill pull different ways. One says to drop a comment when a check already catches the wrong edit. The other lets a rejected alternative stay as one line with its reason. I followed the first, because every comment has to pass it, and the skill says to delete when in doubt.

The test's name states the rule that `loading="lazy"` breaks. The page test in finding 14 would fail on the same edit. An earlier decision went the same way: the main menu got no comment about avoiding `NavLink`, because tests catch it.

**Found while deciding:**
- `code-clarity` skill: drop a comment when a check catches the edit, and delete when in doubt — `.claude/skills/code-clarity/SKILL.md:94`, `:97`
- `code-clarity` skill, pointing the other way: a rejected alternative may stay as one line with the reason — `.claude/skills/code-clarity/SKILL.md:127`
- The test that fails — `src/frontend/components/ResponsiveImage.test.jsx`, "loads a lazy image only once the visitor scrolls near it"
- The reason, already written down — `docs/roadmap/changelog/2026-12-23-build-makes-smaller-images.md:9`
- Past decisions on comments a test covers, both accepted without the user looking, so weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entries 9 and 15
- Checked with nothing relevant: `principles.md`, `context.md`, the GitHub API (no PR)

**Agent confidence:** 72 — the user may prefer to keep it, because the failing test doesn't explain the Chrome behaviour, and someone could change the test to match their edit.

**From:** clarity, Medium, confidence 70

**User's call:** auto-accepted

**Learned:** no

## 11. Should the code that watches for an image coming near the screen move out of the effect into a named function?

**Context:** Visitors would see no difference. `ResponsiveImage` uses a React effect to watch each waiting image and load it once it's within 400 pixels of the screen.

**Before this change:** The component didn't exist. A package did this work.

**What this change does:** It adds the component, with the watching code written inside the effect.

**Issue:** The finding is real but small. The effect creates the watcher, checks what it reports, sets the distance, starts it and returns the clean-up. A reader has to go through all of that to learn that it means "load once near the screen".

**Call:** fix

**Kind:** engineering

**Proposed:** Move the watcher into a function below the component, in the same file. The effect becomes:

```js
useEffect(() => {
    if (!shouldLoad) {
        return watchUntilNear(imageRef.current, () => setShouldLoad(true));
    }
}, [shouldLoad]);
```

`watchUntilNear(element, onNear)` creates the observer with the 400-pixel distance, calls `onNear` when the element comes into range, and returns the function that disconnects it. Images load exactly as they do now.

**Why:** The `code-clarity` skill covers effects by name: "keep an effect's body short and call named steps". It sets no line limit, but this effect mixes the decision to load with the details of a browser feature. The `code-design` rule against sharing code too early doesn't apply, because this is a private step in one file. I made the change in a copy, and the tests, lint and format check passed.

**Found while deciding:**
- `code-clarity` skill: effects stay short and call named steps — `.claude/skills/code-clarity/SKILL.md:41`
- The effect — `src/frontend/components/ResponsiveImage.jsx:9-25`
- A past decision to split a 24-line function for mixing levels of detail. It was accepted without the user looking, so it's weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 32
- Trial in a copy outside the repo, 23 December 2026: all page and component tests passed
- Checked with nothing relevant: `principles.md`, `context.md`, the roadmap step, the GitHub API (no PR)

**Agent confidence:** 80 — a written rule covers effects directly. The user might find an effect this size readable as it is.

**From:** clarity, Medium, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 12. Should the new `img { width: auto; height: auto }` rule have a comment that stops someone deleting it?

**Context:** Pages keep space for each picture before it loads, so they don't jump about. `ResponsiveImage` does this by giving every image `width` and `height` attributes. The rule in `src/root.scss` stops those attributes also setting the size the image is drawn at.

**Before this change:** Images had no such attributes, so the rule wasn't needed and didn't exist.

**What this change does:** It adds the attributes and the rule, with nothing to say they belong together.

**Issue:** The finding is real. The rule looks like it repeats the browser's default, so it's an easy thing to tidy away. I removed it from the built site and opened 15 pages at 1280 px wide. Four had stretched images:
- `/stc/print-and-play`: all 693 images. A card drawn at 234 by 328 became 234 by 525.
- `/twoa`: 20 of 24 images.
- `/`: 12 of 17.
- `/darkham`: 12 of 16.

The other 11 didn't change. So it's four pages rather than "many", but one of them is for printing cards. No check catches it: with the rule deleted, all the tests still passed and the site still built.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one line above the rule in `src/root.scss`:

`// Don't delete this: the width and height attributes would then set the drawn size, and stretch images styled by width alone.`

The site stays the same.

**Why:**
- The `code-clarity` skill allows a comment only when it names a wrong edit and what breaks, nothing nearby says it, and no check catches it. All three are true here.
- The reviewer's wording mostly explains what the rule does. This version names the edit and the damage, as the skill asks.
- The skill prefers a test to a comment. But the tests run in jsdom, which doesn't work out layout, so they can't see a stretched image. A real test would need a browser added to the checks, which is too much for one rule.

**Found while deciding:**
- Comment rule — name the wrong edit and what goes wrong, then check that nothing nearby says it and no tool catches it — `.claude/skills/code-clarity/SKILL.md:85`, `:96-97`
- Trial on the built site in Chromium, 2026-12-23 — the four pages above stretched without the rule. I didn't open the two Darkham Horror print pages, whose images don't have the attributes — `src/root.scss:45`
- Trial in a scratch copy, 2026-12-23 — with the rule deleted, 136 tests passed and 5 failed as expected, the same as with it. The copy also had finding 5's suggested fix in it
- Root `CLAUDE.md` — its new notes on images cover `sizes` and `ResponsiveImage`, but not this rule — `CLAUDE.md:30-32`
- Test setup — jsdom, with no browser package in `package.json` — `vite.config.js:28`
- Past calls on comments — they dropped a comment when a test or check caught the mistake, and one said to keep the comment if no test was added. All were auto-accepted, so they're weak evidence — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entries 8, 9 and 15
- Checked with nothing relevant: `principles.md`, `context.md`, the roadmap step, PR (none yet)

**Agent confidence:** 90 — the written comment rule covers this directly, and I tested the damage. Only the exact words are my judgement.

**From:** docs, Medium, confidence 65

**User's call:** auto-accepted

**Learned:** no

## 13. Can the step be marked finished now, when one of its criteria is a table that goes in a pull request that isn't open yet?

**Context:** Visitors never see this. An `x-` in front of a roadmap file's name means the step is finished, and people use it to see what's done on `main`. One criterion says the pull request lists how much each of the 17 pages downloads, before and after.

**Before this change:** The step was `01-lighter-images.md`, unfinished.

**What this change does:** It renames the step to `x-01-lighter-images.md` and updates two links to it.

**Issue:** Strictly, the criterion isn't met at this moment, because the pull request doesn't exist. But the numbers are already measured for all 17 pages, and the rename only reaches `main` when that pull request merges. It matters only if the pull request merges without the table.

**Call:** leave

**Kind:** engineering

**Proposed:** Keep the rename and the two link changes. Put the before and after table for all 17 pages in the pull request's description when it opens, and check it's there before merging. If it can't be there, undo the rename and both links.

**Why:**
- The rules hold back the `x-` only for things that can't be checked until the work is on `main`. This one can be checked before merging.
- Renaming afterwards would need a second pull request just to change a name.
- The static site step did the same. It also asked for things to be listed in the pull request, was renamed in the commit that built it, and its pull request then listed them.

**Found while deciding:**
- Roadmap rule — a step is finished once every criterion is checked, and its name waits only for checks that need the work on `main` — `docs/roadmap/CLAUDE.md:20`
- The criterion — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:13`
- `vibe` skill — marks the step done before the review and before the pull request opens — `.claude/skills/vibe/SKILL.md`, "Step 3: Build it and update the step"
- Static site step, 2026-12-23 — renamed in commit 11f79e0, before PR 2 opened. The PR then listed the differences and the `npm audit` problems its criteria asked for — https://github.com/Kenneth-Siu/keyboards-and-dice/pull/2
- Measurements — before and after figures for all 17 pages exist, so the table can be written now
- Past call on when a step counts as finished — it separates checks that need the live site from the rest. It was auto-accepted, so it's weak evidence — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 9
- Checked with nothing relevant: `principles.md`, `context.md`, PR (none for this branch yet)

**Agent confidence:** 91 — the written rule and a merged pull request both support it. It rests on the table being in the description before merging. I didn't check the step's other criteria for this call.

**From:** docs, High, confidence 35

**User's call:** auto-accepted

**Learned:** no

## 14. Should a test check that a gallery's first cards load straight away and its last ones wait, or is looking in a browser enough?

**Context:** `/stc/card-image-gallery` shows 273 cards. The first eight should load at once, and the rest only as the visitor scrolls. If that broke, the page might look fine on a fast connection while downloading far more than it needs.

**Before this change:** Every gallery card waited for scrolling, through a package. No test checked it.

**What this change does:** The gallery decides which cards wait by position, `CardImage` passes that on, and `ResponsiveImage` acts on it. Tests cover only the last part.

**Issue:** The finding is real. In a clean copy, I reversed the gallery's condition, and all 48 page and component tests still passed. They also passed when `CardImage` stopped passing `lazy` on. With that second break, every card would load on opening. The whole gallery is about 9 MB on a phone, against 0.6 MB when it opens now.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one test to `src/pages.test.jsx`, run for both `/stc/card-image-gallery` and `/stc/rankings`. Name it something like "loads the first cards at %s straight away, and the last only once the visitor scrolls near it". It shows the page, finds the `img.card-image` elements, and checks that the first has a `src` and the last doesn't. Don't check how many load, so the count can change freely. Add it together with finding 2, because every rankings card waits today and that half would fail until then.

**Why:** The `test-writing` skill keeps page tests for "a control that isn't connected to its logic", and this is that kind of break. It leaves to the eye how a page looks, but which images load isn't a matter of looks. It's one of the step's criteria, and a slip would be easy to miss by eye.

I tried the test in a copy with finding 2's changes. It passed on correct code. It failed with the condition reversed, with `lazy` dropped from `CardImage`, and with the browser's own `loading="lazy"` swapped in. The rankings page is worth including because finding 2 gives it its own logic for picking the first cards.

**Found while deciding:**
- `test-writing` skill: what page tests are for, and what is left to the eye — `.claude/skills/test-writing/SKILL.md:61-62`
- Lighter images step: top images load straight away, and later ones wait for scrolling — `docs/roadmap/x-m02-up-to-date/x-01-lighter-images.md:8`
- The untested links — `src/frontend/pages/stc/cardImageGallery/CardImageGallery.jsx:119`, `src/frontend/components/cardImages/CardImage.jsx:11`
- A similar test in the same file checks that the print page doesn't wait for scrolling — `src/pages.test.jsx`, "prints every copy of every Space the Convergence card…"
- Trial in a clean copy outside the repo, 23 December 2026: both breaks pass today's tests and fail the new one
- Checked with nothing relevant: `principles.md`, `context.md`, the archive (no calls the user made themselves), the GitHub API (no PR)

**Agent confidence:** 85 — the test rules fit well, and the test catches every break I tried. Adding the rankings page goes beyond the reviewer's request, so the user may want only the gallery.

**From:** tests, High, confidence 72

**User's call:** auto-accepted

**Learned:** no

## 15. Should a test check that each Space the Convergence card gets its own picture from the new lookup?

**Context:** Every card in the gallery and the rankings shows a picture found by its file name. A wrong match would show one card in another's place.

**Before this change:** Each card's data pointed straight at an imported picture. No test checked the match.

**What this change does:** Each card's data holds a file name, and one line in `src/shared/cardList.js` looks up the picture with that name.

**Issue:** The reviewer is right that no test covers this. When I made every card use the first picture, all the page tests still passed. The likelier mistakes are already caught: a misspelt file name or a wrong folder each failed four tests.

**Call:** leave

**Kind:** engineering

**Proposed:** Add no test. The code stays as it is.

**Why:**
- The line looks a picture up by its exact file name. An ordinary mistake there finds no picture, and the tests catch that. Giving a card another card's picture would take a deliberate rewrite.
- The test guide allows skipping a case when a break is unlikely, and says trivial code doesn't need a test.
- The realistic way to show a wrong card is a wrong file name in the data. The suggested test checks only one or two cards, so it would almost certainly miss that.
- The data is right today: all 273 file names match their card's name, apart from commas and apostrophes.

**Found while deciding:**
- Trial in a copy outside the repo, 2026-12-23 — giving every card the first picture passed all tests, and so did swapping two cards' file names. A misspelt file name and a wrong folder each failed four — `src/shared/cardList.js:8`, `src/pages.test.jsx`
- I compared every card's name with its file name — 273 checked, 15 differ, all only in commas or apostrophes — `data/rawCardList.js`
- Test guide — when a case can be skipped — `.claude/skills/test-writing/SKILL.md`, step 2b
- Archive — an earlier run proposed a test for a one-line random pick of a quote. That line could go past the end of its list, which this one can't. It was auto-accepted, so it doesn't show the owner's view — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 4
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, backlog, lighter images step. The branch has no PR.

**Agent confidence:** 68 — the gap is real, and the test would be short. An owner who wants every lookup tested would choose to add it.

**From:** tests, High, confidence 35

**User's call:** auto-accepted

**Learned:** no
