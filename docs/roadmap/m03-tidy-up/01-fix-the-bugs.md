# Fix the known bugs

Show the main menu whole at every window width, and print the right Darkham Horror supply cards whatever number of players the address gives.

## Acceptance criteria

- The site's name in the main menu is on one line, or is shown whole, at every width from 320 px to 1920 px, on every page with the menu.
- The other links in the menu are shown whole at those widths too.
- The outline that shows which menu link the keyboard is on is never cut off.
- The menu keeps its look. The pull request lists each visible change, compared with the live site.
- `/darkham/print-and-play-scenario` prints the supply cards for the number of players in its address when that's a whole number from one to four. For anything else, such as `?players=abc`, `-1`, `1.5`, `0` or `5`, it prints them for four players, as it does when the address gives no number.

## Additional information

- **The menu's name wraps in any window 1008 px wide or more,** not only near 1280 px, because the menu's contents stop getting wider there. Whether it wraps depends on the visitor's font. With Inter, "Keyboards & Dice" takes two lines and the bottom of the second is cut off.
- **The About link is missing on narrow screens with some fonts.** With Inter, it moves to a line below the menu's edge at widths from 381 px to 606 px, so nobody can see it.
- **What happens today with a bad number of players:** `abc`, `-1` and `1.5` show an error instead of the cards. `0` leaves some supply cards out, and `5` prints supply cards for five players.
