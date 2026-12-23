# 2026-12-23: The site is built with React Router, with no server

[The static site step](../x-m01-back-online/x-02-static-site.md) used its first choice, React Router's framework mode, so Astro wasn't needed. A trial covered the three things its docs leave open:

- **Plain JavaScript** works, and it doesn't need TypeScript installed. Files with JSX in them have to end in `.jsx`.
- **A path such as `/keyboards-and-dice/`** works, but the build puts the pages in a folder of that name inside the files to publish. A last step in `react-router.config.js` moves them up.
- **A real 404 page** works. The build writes it as `404/index.html`, and the same last step moves it to `404.html`.

These choices were made while building it, without asking the owner:

- The site runs on Node 26, the newest long-term support version when this was done. All the tools accept it, and it's supported for longer than Node 24.
- The one setting for the path is an environment variable, `SITE_PATH`, so a workflow can set it without a change to the code.
- Prettier formats the code, ESLint lints it and Vitest runs the tests.
