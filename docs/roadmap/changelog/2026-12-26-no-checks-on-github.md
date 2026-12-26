# 2026-12-26: GitHub runs no checks, and the browser tests run only when asked

The owner made two choices:

- **Claude runs [the browser tests](../m04-secure-packages/x-01-browser-tests.md) only when asked.** Before, it ran them after every code change. [The security check](../m04-secure-packages/x-03-security-check.md) still runs them on every update.
- **GitHub only builds and publishes the site.** Before, it ran every check on each pull request and before each deploy, as [Deploy to GitHub Pages](../x-m01-back-online/x-03-deploy-to-github-pages.md) asked, and a failed one stopped the site being published. Now only the checks Claude runs before a push do that job.
