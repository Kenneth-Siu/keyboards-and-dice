# Make the images lighter

Send each visitor smaller images, and only the ones they're about to see, so pages open quickly on a phone.

## Acceptance criteria

- Pages show images in a modern format, at a size close to the size they're drawn.
- An image further down a page loads only when the visitor scrolls near it. Images at the top load straight away.
- Pages don't jump about as images load, because space is kept for each one.
- Cards stay readable, on phones and on large screens, side by side with today's.
- The three print pages still print at today's quality or better, and don't leave out images that haven't been scrolled to.
- The pull request lists how much each of the 17 pages downloads, before and after.
- The original images stay in the repo, and a command makes the smaller ones from them.

## Additional information

- `data/` is 52 MB in 481 files: about 22 MB of Space the Convergence cards, 15 MB for The Worlds of Android and 13 MB for Darkham Horror.
- The home page and the three project pages load all their images at once today. Only the galleries, the rankings, the rules FAQ and the new mechanics on `/stc` wait for scrolling.
- `/stc/card-image-gallery` and `/stc/rankings` are 2.6 MB of HTML each, before any card image. The placeholder picture shown while a card loads is written into the page once per card. Keep one copy instead, or use something that needs no picture.
- The Darkham Horror print pages take their images from another of the owner's repos, so they aren't part of this step.
