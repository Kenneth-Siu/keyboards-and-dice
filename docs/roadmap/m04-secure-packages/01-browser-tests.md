# Test the site in a real browser

Tests open the built site in a real browser and use it as a visitor would, so a change that breaks a page is caught before it's published.

## Acceptance criteria

- `npm run test:browser` builds the site, serves the built files the way GitHub Pages does, and tests them in Chromium with Playwright.
- The tests cover everything a visitor can do:
  - open every page, the two with no links to them included, at phone and desktop widths;
  - move between pages with the menus and the browser's back button, and start each new page at the top;
  - filter the Space the Convergence cards by color and rarity;
  - open and close an archetype's description;
  - open the three print pages, and get the right supply cards for `?players=2`;
  - see the Page Not Found page at an address that doesn't exist.
- The menus, filters and archetypes are also used with the keyboard alone.
- A test fails if a page has an error nobody caught, or if one of the site's own pictures doesn't load.
- The tests need no other website. Pictures from other addresses get a stand-in, because `npm run check-links` already checks those addresses.
- `.github/workflows/check-and-deploy.yml` runs the tests on every pull request and before every deploy. A failure stops the site being published.
- The root `CLAUDE.md` lists the command under "Checks", and the `test-writing` skill says when to add or change a browser test.

## Additional information

- The tests in `src/` use jsdom, which imitates a browser. It doesn't lay out pages, load pictures or run the built scripts, so these tests cover what it can't. They don't repeat the details it already checks.
- Playwright and Chromium already come with Claude's cloud sessions. GitHub's machines have to download Playwright's own Chromium.
- **What was tried on 26 December 2026:** a rough script opened the built site at 390 px and 1280 px wide, on every page but the three print pages. There were no errors, except the 404 the browser reports for the Page Not Found page.
