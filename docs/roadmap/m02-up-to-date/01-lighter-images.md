# Make the images lighter

Send each visitor smaller images, and only the ones they're about to see, so pages open quickly on a phone.

## Acceptance criteria

- Apart from the three print pages, pages show images in a modern format, at a size close to the size they're drawn.
- On those same pages, an image further down loads only when the visitor scrolls near it. Images at the top load straight away.
- Pages don't jump about as images load, because space is kept for each one.
- Cards stay readable, on phones and on large screens, side by side with today's.
- `/stc/print-and-play` still prints at today's quality or better, and doesn't leave out images that haven't been scrolled to.
- The two Darkham Horror print pages don't change. Their images come from another of the owner's repos.
- The pull request lists how much each of the 17 pages downloads, before and after.
- The original images stay in the repo, and a command makes the smaller ones from them.

## Additional information

- `data/` is about 52 MB: 22 MB of Space the Convergence cards, 15 MB for The Worlds of Android and 13 MB for Darkham Horror.
- `/`, `/twoa` and `/darkham` load all their images at once today. `/stc` does too, except for the cards that show its new mechanics. The galleries, the rankings and the rules FAQ wait for scrolling.
- The placeholder picture shown while a card loads is one small file that every card shares. The build writes an image under 4 KB straight into the page instead, once for each place that shows it. If the placeholder gets that small, a gallery page would hold a copy for every card.
