# Fix the known bugs

Show the main menu whole at every window width, and print the right Darkham Horror supply cards whatever number of players the address gives.

## Acceptance criteria

- The site's name in the main menu is on one line, or is shown whole, at every width from 320 px to 1920 px, on every page with the menu.
- The other links in the menu are shown whole at those widths too.
- The outline that shows which menu link the keyboard is on is never cut off.
- The menu keeps its look. The pull request lists each visible change, compared with the live site.
- `/darkham/print-and-play-scenario` prints the supply cards for the number of players in its address when that's a whole number from one to four. For anything else, such as `?players=abc`, `-1`, `1.5`, `0` or `5`, it prints them for four players, as it does when the address gives no number.

## Additional information

- **Before this step, the site's name wrapped in any window 1008 px wide or more,** not only near 1280 px, because the menu's contents stop getting wider there. Whether it wrapped depended on the visitor's font. With Inter, "Keyboards & Dice" took two lines and the bottom of the second was cut off.
- **The About link was missing on narrow screens with some fonts.** With Inter, it moved to a line below the menu's edge at widths from 381 px to 606 px, so nobody could see it.
- **What a bad number of players did before:** `abc`, `-1` and `1.5` showed an error instead of the cards. `0` left some supply cards out, and `5` printed supply cards for five players.
- **What was checked on 23 December 2026:** the menu was measured in Chromium at widths from 320 px to 1920 px, with Inter, Liberation Sans (the same widths as Arial), DejaVu Sans and Carlito. Nothing in it was cut off. With DejaVu Sans, the widest, the other links still take two lines in a wide window, and the menu grows to fit them. It hasn't been checked with the fonts Windows, macOS and phones use.
