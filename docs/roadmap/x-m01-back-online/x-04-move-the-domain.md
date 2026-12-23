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
  1. In this repo on GitHub, open Settings, then Pages. Under "Custom domain", type `www.keyboardsanddice.com` and click Save. GitHub's docs say to do this before the DNS change, because otherwise someone else could claim the address on GitHub Pages. The page may show a DNS error until job 3 has taken effect.
  2. Merge this step's pull request, so the site is built for its new address, and wait for the deploy to finish. Don't merge it before job 1: that would break the site at its temporary address.
  3. At GoDaddy, open the DNS records for `keyboardsanddice.com`. Edit the `www` CNAME record, which points to an address ending in `herokudns.com`, so it points to `kenneth-siu.github.io` instead. Don't add the repo's name to it. Leave every other record and the domain's forwarding alone.
  4. When the "Enforce HTTPS" box on the same page can be ticked, tick it. That can take up to 24 hours, because GitHub has to check the DNS and then make a certificate. If the page warns about `keyboardsanddice.com` without `www`, ignore it as long as the box can be ticked. If the box is still unavailable after a day, see "Additional information" below.

## Additional information

- The owner owns `keyboardsanddice.com` and is keeping it.
- After the first by-hand job, GitHub should start sending visitors from the temporary address to `www.keyboardsanddice.com`, which still shows a Heroku error until the DNS change has spread. GitHub's docs don't say exactly when that starts. So the site may not be visible at either address for a while. Do the first three jobs one after another to keep that short. The fourth can wait.
- The old `www` record can be remembered for up to an hour, so some visitors may see the Heroku error for that long after job 3. GitHub says a DNS change can take up to 24 hours.
- Once the new record is in use, `https://www.keyboardsanddice.com` may show a security warning until GitHub has made its certificate, which GitHub says can take up to an hour. `http://` should work in the meantime, and nothing needs undoing.
- The repo needs no `CNAME` file. GitHub [ignores it](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages#cname-errors) when a workflow publishes the site, and keeps the domain in the settings.
- **The bare domain, `keyboardsanddice.com`, needed no change for this step.** This was decided without asking the owner. On 23 December 2026, GoDaddy sent it to `www` over both `http://` and `https://`. Only its front page was sent on: `keyboardsanddice.com/stc` answered with a 404. Later that day the owner [moved the bare domain to GitHub](../changelog/2026-12-23-bare-domain-moves-to-github.md), which fixed that for `http://`. `https://` there is waiting for a certificate, which the [backlog](../backlog.md) keeps track of.
- **If "Enforce HTTPS" is still unavailable a day after job 3,** try these in order:
  1. Verify the domain first, as the last bullet here says. The next job briefly leaves the address unclaimed on GitHub Pages.
  2. Click Remove next to the custom domain, type it again and click Save, which makes GitHub start again.
  3. If that doesn't work, the bare domain's own records may be the cause: GitHub [says](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https#verifying-the-dns-configuration) extra ones can stop it making the certificate. Point them at GitHub, even though job 3 says to leave them alone. At GoDaddy, turn off the domain's forwarding, which also unlocks its `A` records. Replace every `A` record for `@` with four, one for each of `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. Check them first against [GitHub's list](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain). Then do job 2 of this list again. `https://` may fail on the bare domain until GitHub has made a certificate for it.
- GitHub also recommends [verifying the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) on the owner's account, ideally before job 1, so nobody else can use it on GitHub Pages. It's optional and can take up to 24 hours, so the jobs above don't have to wait for it: job 1 claims the address before the DNS change. Do it before ever clicking Remove next to the custom domain, because by then the address points at GitHub and someone else could claim it. Keep the TXT record it adds at GoDaddy.
