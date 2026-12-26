# Fix the packages with known security faults

The four packages npm reports as faulty move to fixed versions, and npm stops picking versions that are only days old.

## Acceptance criteria

- `npm audit` reports no faults that have a fixed version at least 7 days old.
- Where the packages that use a faulty one don't allow a fixed version, an `overrides` entry in `package.json` forces it. This is called a pin. Each pin replaces only the faulty versions.
- The repo records which security fault each pin is for, so a later check can tell when the pin isn't needed.
- The built site is the same as before, file for file.
- `.npmrc` sets npm's `min-release-age` to 7 days, so npm doesn't pick a version newer than that. A hijacked release is most likely to be found in its first days.
- **By hand**, at any time: in the repo's settings on GitHub, under Advanced Security, turn on **Dependabot alerts**. Leave **Dependabot security updates** off, because [the security check](03-security-check.md) makes the updates itself.

## Additional information

- **What npm reported on 26 December 2026:** `domutils`, `css-what`, `css-select` and `svgo` are faulty. They're only used to build the site, to turn its own SVG files into components. `npm audit --omit=dev` found nothing.
- `npm audit fix` says it can fix them but changes nothing, even with no limit on a version's age, because the packages that use them don't allow the fixed versions.
- **Two pins cleared all four in a trial that day:** `domutils` below 4.1.0 to 4.1.2, and `css-what` below 8.1.0 to 8.1.0. The unit tests and lint passed, and the built site was the same, file for file.
- `min-release-age` only affects versions npm picks. `npm ci` installs what the lock file names, whatever its age.
