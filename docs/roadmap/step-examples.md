# Step examples

Examples from this repo's plan of the step rules in [CLAUDE.md](CLAUDE.md). Use them to judge a new case.

## A step written to the template

[Move the domain](x-m01-back-online/x-04-move-the-domain.md) has a one-line summary, then acceptance criteria that each say something you can check, such as "`http://` goes to `https://`". The owner's jobs at GoDaddy and GitHub are marked **By hand**, in the order to do them.

## Saying what to build

- **Say what a visitor gets, not how the code does it.** [Lighter images](x-m02-up-to-date/x-01-lighter-images.md) says an image loads only when the visitor scrolls near it. It doesn't say which package or attribute does that.
- **Name the tool when choosing it is the decision.** [The static site step](x-m01-back-online/x-02-static-site.md) names React Router's framework mode and a second choice, because the point of the step is to replace the build tool.
- **Put facts someone would have to look up again under additional information.** [Links and downloads](x-m02-up-to-date/x-02-links-and-downloads.md) says what was found when the links were checked, and the date.

## Splitting

- **A clean dividing line:** deploying and moving the domain are two steps. The site can be checked at its GitHub address before the real one points to it.
- **Nothing to replace later:** the images are made lighter after the new build tool is in, so nothing is set up for the old one and then redone.
- **Brought in when first used:** the workflow that publishes the site comes with [the deploy step](x-m01-back-online/x-03-deploy-to-github-pages.md), not with the static site step before it.
- **A deliberate break from the rule:** [the static site step](x-m01-back-online/x-02-static-site.md) was large, because React, the router, the build tool and the server all depended on each other's versions. Changing one at a time would have meant making each work with old packages that the next change removes.
