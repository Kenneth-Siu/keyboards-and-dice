# Move the domain

Point `www.keyboardsanddice.com` at the new site, so old links work again.

## Acceptance criteria

- `https://www.keyboardsanddice.com` shows the new site, and `http://` goes to `https://`.
- `keyboardsanddice.com` still sends people to `www.keyboardsanddice.com`, over both `http://` and `https://`.
- All 17 pages, the "Page Not Found" page and the downloads work at the new address.
- `kenneth-siu.github.io/keyboards-and-dice/` sends people to the new address.
- The other two image sites on `kenneth-siu.github.io` still load.
- **By hand, in this order:**
  1. In this repo on GitHub, open Settings, then Pages, and set the custom domain to `www.keyboardsanddice.com`. Doing this before the DNS change stops anyone else from claiming the address on GitHub Pages.
  2. At GoDaddy, change the `www` record so it's a CNAME pointing to `kenneth-siu.github.io`.
  3. Merge this step's pull request, so the site is built for its new address.
  4. When GitHub says the domain is ready, which can take a day, turn on "Enforce HTTPS" on the same page.

## Additional information

- On 22 December 2026, `www.keyboardsanddice.com` showed Heroku's "Application Error" page. `keyboardsanddice.com` redirected to `www` over both `http://` and `https://`, so its setup may not need to change.
- Between the by-hand jobs, the site's links and images are broken until step 3 is done and the DNS change has spread, because it's built for one address and served from the other. It's already offline, so nobody loses anything.

## Open questions

- **Does the owner still control the domain, and want to keep it?** Recommended: keep it, since it's what old links use. It costs a yearly fee, even though the hosting is free. If not, this step is dropped and the site stays at `kenneth-siu.github.io/keyboards-and-dice/`.
