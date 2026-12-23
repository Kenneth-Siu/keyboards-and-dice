# 2026-12-23: The bare domain moves to GitHub

This replaces the decision to [leave the bare domain as it is](2026-12-23-bare-domain-stays-at-godaddy.md). GoDaddy only sent on the front page of `keyboardsanddice.com`, so any other address there gave a 404.

The owner deleted GoDaddy's forwarding and gave `@` GitHub's four `A` records. GitHub now sends every `http://` address on the bare domain to the same page on `www.keyboardsanddice.com`. `https://` works there only once GitHub has made a certificate for it, which the [backlog](../backlog.md) keeps track of.
