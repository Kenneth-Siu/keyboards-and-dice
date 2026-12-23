# 2026-12-23: The build makes the smaller images

[The lighter images step](../x-m02-up-to-date/x-01-lighter-images.md) asked for a command that makes smaller images from the originals. That command is `npm run build`, using the package `vite-imagetools`. The smaller images aren't saved in the repo, so they can't go out of date and the repo doesn't grow. The cost is a slower build and more files to publish.

These choices were made while building it, without asking the owner:

- The images are WebP. AVIF files were smaller, but took about fifteen times as long to make.
- No width is below 320 pixels. At 250, card text was visibly softer than before on an ordinary screen.
- The site decides when to load an image further down the page. The browser's own setting for this loaded every image on the home page straight away. The cost is that images further down any page don't appear if scripts don't run, or if someone prints or saves the page before scrolling to them. `/stc/print-and-play` isn't affected.
