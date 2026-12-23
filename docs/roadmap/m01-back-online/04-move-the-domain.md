# Move the domain

Point `www.keyboardsanddice.com` at the new site, so old links work again.

## Acceptance criteria

- The `SITE_PATH` environment variable that `.github/workflows/check-and-deploy.yml` sets is `/`, so the site is built for `www.keyboardsanddice.com`.
- The root `CLAUDE.md` gives the new address.
- **After merging:** `https://www.keyboardsanddice.com` shows the new site, and `http://` goes to `https://`.
- **After merging:** `keyboardsanddice.com` still sends people to `www.keyboardsanddice.com`, over both `http://` and `https://`.
- **After merging:** all 17 pages, the "Page Not Found" page and the downloads work at the new address.
- **After merging:** `kenneth-siu.github.io/keyboards-and-dice/` sends people to the new address.
- **After merging:** the other two image sites on `kenneth-siu.github.io` still load.
- **By hand, in this order:**
  1. In this repo on GitHub, open Settings, then Pages, and set the custom domain to `www.keyboardsanddice.com`. Doing this before the DNS change stops anyone else from claiming the address on GitHub Pages.
  2. Merge this step's pull request, so the site is built for its new address, and wait for the deploy to finish.
  3. At GoDaddy, change the `www` record so it's a CNAME pointing to `kenneth-siu.github.io`.
  4. When GitHub says the domain is ready, which can take a day, turn on "Enforce HTTPS" on the same page.

## Additional information

- The owner owns `keyboardsanddice.com` and is keeping it.
- On 22 December 2026, `www.keyboardsanddice.com` showed Heroku's "Application Error" page. `keyboardsanddice.com` redirected to `www` over both `http://` and `https://`, so its setup may not need to change.
- After the first by-hand job, GitHub sends visitors from the temporary address to `www.keyboardsanddice.com`, which still shows the Heroku error until the DNS change has spread. So the site can't be seen at either address for a while. Do the first three jobs one after another to keep that short. The fourth can wait.
