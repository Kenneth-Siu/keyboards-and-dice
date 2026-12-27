# Test the site in a real browser

Tests open the built site in a real browser and use it as a visitor would, so they catch a change that breaks a page.

## Acceptance criteria

- `npm run test:browser` builds the site, serves the built files the way GitHub Pages does, and tests them in Chromium with Playwright.
- The tests try each thing a visitor can do once, in the built site. Exact results, such as which cards a filter leaves, stay in the tests in `src/`:
  - open every page, the two with no links to them included, at phone and desktop widths;
  - move between pages with the menus and the browser's back button, and start each new page at the top;
  - get from the home page to each project's cards and downloads, the rules FAQ and the About page, with the links on the pages;
  - scroll to the bottom of each page, with every one of the site's own pictures loaded by then;
  - filter the Space the Convergence cards by colour and rarity, see the pictures of the cards that are left, and turn the filters off again;
  - open and close an archetype's description;
  - open the three print pages, and get the right supply cards for `?players=2`;
  - from the downloads pages, open each print page in a new tab, get the file of cards for Cockatrice, and open the mods and print files on other websites;
  - open a contact link on the About page;
  - see the Page Not Found page at an address that doesn't exist.
- The menus, filters and archetypes are also used with the keyboard alone.
- A test fails if a page doesn't show its own title and content, if the browser's console reports an error, or if one of the site's own pictures doesn't load. The 404 for the Page Not Found page is expected.
- The tests need no other website. Pages and pictures from other addresses get a stand-in, because `npm run check-links` already checks those addresses.
- The full set runs when the owner asks, and in every run of the security check, as [the weekly schedule](06-weekly-schedule.md) says. Claude also runs the tests a change adds or changes, before it's pushed or its pull request is ready. GitHub doesn't run them. The owner chose this after the step was built.
- The root `CLAUDE.md` lists the command under "Checks", and the `test-writing` skill says when to add or change a browser test.

## Additional information

- The tests in `src/` use jsdom, which imitates a browser. It doesn't lay out pages, load pictures or run the built scripts, so these tests cover what it can't.
- Playwright and Chromium already come with Claude's cloud sessions. Other computers have to download Playwright's own Chromium. Each Playwright version looks for one exact browser, so in a cloud session the tests have to be told to use the one that's there.
- **What was tried on 26 December 2026:** a rough script opened the built site at 390 px and 1280 px wide, on every page but the three print pages. There were no errors, except the 404 the browser reports for the Page Not Found page. The print pages haven't been tried.
