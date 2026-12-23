# claude/m01-domain · 2026-12-23

Scope: branch against main, with uncommitted changes

## 1. Where should the instructions for pointing the bare domain at GitHub live, given that the owner may need them before the domain step is finished?

**Context:** A visitor types `keyboardsanddice.com` or `www.keyboardsanddice.com`. The site lives at the `www` address. The bare one, without `www`, is sent on to it by GoDaddy. The last job in the domain step is to turn on "Enforce HTTPS" in GitHub's settings, which needs a security certificate. If GitHub can't make that certificate, one possible cause is that the bare domain's records point at GoDaddy. The step gives the owner a fallback for that case.

**Before this change:** The step had no fallback. It said only that the bare domain's setup "may not need to change", and the backlog had no question about it.

**What this change does:** It adds the fallback to the step and a question to the backlog about making every address on the bare domain work. The instructions for changing the records are only in the backlog question. They say to follow them "once the domain step is finished".

**Issue:** This is real, and this change introduces it.
- **The two files contradict each other.** The fallback is only used while the step is unfinished. The step can't be finished without HTTPS, because one of its criteria is that `http://` goes to `https://`.
- **It also clashes with job 3,** which says to leave every other record and the forwarding alone.
- **The link can go stale.** The roadmap rules remove a backlog item once it's planned or fixed, which would take the instructions with it.
- **A step is missing.** GitHub says that after changing DNS records you may need to remove the custom domain and add it again. Neither file says to do that after changing the bare domain's records.

It only matters if HTTPS gets stuck, but that's when the owner most needs clear instructions.

**Call:** fix

**Kind:** engineering

**Proposed:** Put the full instructions in the step, and have the backlog question link to them.

In `x-04-move-the-domain.md`, replace the "If 'Enforce HTTPS' is still unavailable" bullet with this. It includes the change from finding 6.

> - **If "Enforce HTTPS" is still unavailable a day after job 3,** try these in order:
>   1. Verify the domain first, as the last bullet here says. The next job briefly leaves the address without an owner on GitHub Pages.
>   2. Click Remove next to the custom domain, type it again and click Save, which makes GitHub start again.
>   3. If that doesn't work, the bare domain's own records may be the cause: GitHub [says](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https#verifying-the-dns-configuration) extra ones can stop it making the certificate. Point them at GitHub, even though job 3 says to leave them alone. At GoDaddy, turn off the domain's forwarding, which also unlocks its `A` records. Replace every `A` record for `@` with four, one for each of `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. Check them first against [GitHub's list](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain). Then do job 2 of this list again. `https://` may fail on the bare domain until GitHub has made a certificate for it.

In `backlog.md`, shorten the question to this:

> - **Make every address on the bare domain work?** GoDaddy sends `keyboardsanddice.com` to `www.keyboardsanddice.com`, but answers any other address there, such as `keyboardsanddice.com/stc`, with a 404. GitHub can redirect the bare domain instead, which should cover every address. [The domain step](x-m01-back-online/x-04-move-the-domain.md) says how, in its advice for when "Enforce HTTPS" is unavailable. Unless that advice calls for it sooner, wait until the step is finished.

The owner would then have one set of instructions to follow while stuck. If nothing gets stuck, the bare domain stays as it is and the question waits in the backlog.

**Why:** The roadmap rules say a job only the owner can do goes in the step it belongs to, saying "exactly what to do and when". The docs rules say each fact has one home. The step is the better home because finished steps are kept, while backlog items get removed. Rewording only the backlog would fix the contradiction, but the step would still depend on text that's meant to disappear.

**Found while deciding:**
- The step, read 2026-12-23 — job 3 says to leave other records and the forwarding alone, and the fallback points to the backlog — `docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:17` and `:27`
- The backlog — the instructions wait until the domain step "is finished" — `docs/roadmap/backlog.md:38`
- Roadmap rules — a step is finished only when every criterion and by-hand job is checked. Planned or fixed backlog items are removed. Owner jobs go in their step, with exactly what to do and when — `docs/roadmap/CLAUDE.md`, "Marking work done" and "Splitting a step"
- Docs rules — give each rule or fact one home and link to it — `.claude/skills/docs-writing/SKILL.md`, "Say each thing once"
- GitHub's docs on HTTPS — extra `@` records may stop the certificate being made, and Remove then Save restarts the process — https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- GitHub's troubleshooting page — after changing DNS settings, you may need to remove and add the domain again — https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages#https-errors
- GoDaddy's help page — removing the forwarding also unlocks the `A` record for editing — https://www.godaddy.com/help/remove-my-domain-forwarding-19979
- Live check, 2026-12-23 — the bare domain has two `A` records that aren't GitHub's. It redirects to `www` over `http://` and `https://`, and `/stc` answers 404. So the facts in both files are right.
- Earlier decision that a step stays unfinished until its by-hand jobs are checked, `auto-accepted`, so not proof of the user's view — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 9
- Checked with nothing relevant: principles (no rules yet), context, changelog, earlier PRs. This branch has no PR.

**Agent confidence:** 85 — two written rules point to the step as the home. The user might prefer the smaller edit of only rewording the backlog's "once the domain step is finished".

**From:** docs, design and correctness, Medium, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 2. Should the choice to leave the bare domain, `keyboardsanddice.com`, on GoDaddy's forwarding get its own changelog entry?

**Context:** Someone who types `keyboardsanddice.com` without `www` is sent on by GoDaddy, where the domain is registered. The domain step has to decide whether that setup needs changing. This finding is only about where the decision is written down, in `docs/roadmap/changelog/`. No visitor sees a difference.

**Before this change:** The step required the bare domain to keep sending people to `www`. It noted that this already worked, "so its setup may not need to change". That was a loose end, not an entry under "Open questions".

**What this change does:** The step now says the bare domain needs no change, and calls that "the recommended answer, taken without asking the owner". It adds that only the front page is sent on, so `keyboardsanddice.com/stc` gives a 404. The backlog gets a question asking whether to fix that. The changelog says nothing.

**Issue:** The gap is real but small. The step labels this a call made without the owner, and the repo's habit is to put those in the changelog too. The argument against is fair: no marked question was answered, and the criterion for the bare domain is the same as before. There is also a small wording slip. The step never recommended anything, so "the recommended answer" isn't accurate.

**Call:** fix

**Kind:** engineering

**Proposed:** Add one short file and correct one sentence. The bare domain keeps working exactly as it does now.

1. Add `docs/roadmap/changelog/2026-12-23-bare-domain-stays-at-godaddy.md`:

   ```markdown
   # 2026-12-23: The bare domain stays as it is

   [The domain step](../x-m01-back-online/x-04-move-the-domain.md) left open whether the setup of `keyboardsanddice.com`, without `www`, needs to change. It doesn't: GoDaddy already sends it to `www.keyboardsanddice.com`, over both `http://` and `https://`. This was decided without asking the owner.

   Only the front page is sent on. Any other address there, such as `keyboardsanddice.com/stc`, gives a 404. The [backlog](../backlog.md) asks the owner whether to fix that.
   ```

2. In the step's bare domain bullet, change "That was the recommended answer, taken without asking the owner." to "This was decided without asking the owner."

**Why:** The `vibe` skill gives the reason for recording these calls in the changelog: "so the user can find the calls they didn't make". This is that kind of call, and it affects visitors, because deeper addresses on the bare domain fail. The deploy step's entry set the pattern. The changelog rule doesn't strictly require an entry here, but a short one is cheap, and the docs reviewer's rules accept a changelog entry that repeats a step.

**Found while deciding:**
- Roadmap rules — add an entry when an open question is answered, or when a choice about where the site is hosted changes, but not for wording fixes or finished work — `docs/roadmap/CLAUDE.md`, "Changelog"
- `vibe` skill — a recommendation taken without asking goes in both the step and the changelog entry, so the user can find it — `.claude/skills/vibe/SKILL.md:54-56`
- Deploy step's changelog entry, 2026-12-23 — has a part for a choice "settled by taking the step's recommendation, without asking the owner". That one did answer a marked open question, so the match isn't exact — `docs/roadmap/changelog/2026-12-23-deploy-to-github-pages.md`
- Static site step's changelog entry, 2026-12-23 — also lists choices made without asking the owner, and those weren't all marked open questions — `docs/roadmap/changelog/2026-12-23-static-site-build.md`
- The domain step in its first version, 2026-12-22 — already required the bare domain to send people to `www`, with no "Open questions" heading and no recommendation — commit 820148d, `docs/roadmap/x-m01-back-online/x-04-move-the-domain.md`
- Docs reviewer's rules — a step may repeat what the changelog says — `.claude/agents/docs-reviewer.md:80`
- Live check, 2026-12-23 — the bare domain redirects to `www` over `http://` and `https://`, and `https://keyboardsanddice.com/stc` gives a 404, as the step says
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, the archive (every past call is `auto-accepted`, so none shows how the user decides). The branch has no PR yet.

**Agent confidence:** 62 — reading the changelog rule strictly would change this to `leave`, because the plan's criteria didn't change and the step and backlog already record the choice.

**From:** docs and design, Medium, confidence 50

**User's call:** auto-accepted

**Learned:** no

## 4. Should `CLAUDE.md` give the new address on its own, or say that it only works once the domain step is finished?

**Context:** The root `CLAUDE.md` tells every Claude session where the site is. Visitors never see it. Moving the domain takes four jobs by hand. Merging this change is job 2, and pointing `www` at GitHub is job 3.

**Before this change:** `CLAUDE.md` said the site was online at `https://kenneth-siu.github.io/keyboards-and-dice/`, until the domain step moved it to `www.keyboardsanddice.com`. It linked that step.

**What this change does:** It says "The site's address is `https://www.keyboardsanddice.com/`", with no mention of the move and no link.

**Issue:** The finding is real. Today `www.keyboardsanddice.com` answers with Heroku's "Application Error" page. After the merge, that stays true until job 3 is done and the DNS change has spread. The step says that can take up to 24 hours, or longer if job 3 waits. A session working in that gap could take the error for a fault in the site, and nothing in `CLAUDE.md` would point it to the reason.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep the new address, as the step requires, and add a short clause:

> The site's address is `https://www.keyboardsanddice.com/`, once [the domain step](docs/roadmap/x-m01-back-online/x-04-move-the-domain.md) is finished.

When the step is renamed with `x-`, cut everything after the address. A session reading `CLAUDE.md` during the move would then know the address may not work yet, and where to look.

Finding 5 edits another line in the same file, so make both edits together.

**Why:** The docs rules cover this directly: when a doc describes a temporary state, link the step that ends it. Their example is this very move. They also say a wrong instruction is worse than a missing one, because the reader trusts it. The clause adds almost no work later. The step can't be marked finished in this change anyway, because it has "After merging" criteria. The small follow-up that renames it must already search for the old name and fix every link.

**Found while deciding:**
- Domain step — the root `CLAUDE.md` gives the new address, which the proposed wording still does — `docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:8`
- Domain step — the merge is job 2 and the DNS change is job 3, and the site may not be visible at either address for a while — `docs/roadmap/x-m01-back-online/x-04-move-the-domain.md`, "By hand" and "Additional information"
- `docs-writing` skill, "Keep it true" — link the step that ends a temporary state, then fix the link and usually the line when that step is finished — `.claude/skills/docs-writing/SKILL.md`
- Roadmap rules — a step with "After merging" criteria keeps its name until they're checked, and a rename means fixing every link to it — `docs/roadmap/CLAUDE.md`, "Marking work done"
- Live check, 2026-12-23 — `https://www.keyboardsanddice.com/` answers 503 with Heroku's error page, and the temporary address works
- An earlier call on a similar gap, 2026-12-22 — left the pages naming `www` as their real address before the domain moved. It was only `auto-accepted`, and it was about search engines, so it carries little weight here — `.claude/decision-maker/archive/2026-12-22-claude-m01-claude-setup.md`, entry 8
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`, changelog. The branch has no PR yet.

**Agent confidence:** 72 — doing job 3 straight after the merge would make the gap so short that leaving the line alone is just as good.

**From:** design and docs, Low, confidence 60

**User's call:** auto-accepted

**Learned:** no

## 5. Now that the published site is served from `/`, what should happen to the `SITE_PATH` setting, the line in `CLAUDE.md` about it, and the code that lets the site run from a folder?

**Context:** Visitors see no difference whichever way this goes. `SITE_PATH` tells the build whether the site sits at the top of an address (`/`) or in a folder such as `/keyboards-and-dice/`. The folder form was needed for the temporary GitHub address. `sitePath.js` reads the setting, and `react-router.config.js` has an extra step that moves the pages for the folder form.

**Before this change:** The workflow set `SITE_PATH` to `/keyboards-and-dice/`, so the published site used the folder form. The tests built and checked both forms.

**What this change does:** The workflow sets `SITE_PATH` to `/`, which is also the value used when nothing is set. The folder code and its tests stay. `CLAUDE.md` still says "It's `/` when it isn't set, and the workflow sets it for the published site."

**Issue:** The finding is real, in three parts:
- The `CLAUDE.md` line is still true word for word, but it suggests the published site uses something other than `/`.
- The workflow setting now changes nothing, although the step asks for it by name.
- Once the domain has moved, nothing published uses the folder form. It costs one extra build in every test run, about 5 seconds when last timed.

**Call:** fix

**Kind:** engineering

**Proposed:** Correct the doc, leave the code and workflow as they are, and note the clean-up for later.

1. In "Checks" in the root `CLAUDE.md`, change the line to: "The `SITE_PATH` environment variable is the path the site is served from. It's `/` when it isn't set, and the workflow sets it to `/` for the published site too."
2. Keep `SITE_PATH: /` in the workflow.
3. Add this under "Small jobs" in `docs/roadmap/backlog.md`:

   > - **Remove the setting for the site's path,** once [the domain step](x-m01-back-online/x-04-move-the-domain.md) is finished. Only the temporary address needed the site to work from a folder such as `/keyboards-and-dice/`. That covers `SITE_PATH` in the workflow and the root `CLAUDE.md`, `sitePath.js` and its test, `movePagesToTopFolder` in `react-router.config.js`, and the second build in `src/build.test.js`.

The site would build and publish exactly as this change already makes it. Finding 4 edits the same `CLAUDE.md`, so make both edits together.

**Why:**
- The step's first criterion says the workflow sets the variable to `/`. Deleting the setting would go against the written plan to save two lines.
- The folder form was built for a stated need: the static site step says the deploy step "needs both". That need ends when the new address is confirmed, not when this merges. Until then, the folder form is the way back if the domain move goes wrong.
- After that, it's code with no current use, which the `code-design` skill's `yagni` rule argues against keeping. The backlog is where this repo keeps small clean-ups like this one.

**Found while deciding:**
- Domain step — the variable the workflow sets is `/` — `docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:7`
- Static site step — one setting must work for `/` and `/keyboards-and-dice/`, because the deploy step needs both — `docs/roadmap/x-m01-back-online/x-02-static-site.md`, "The pages"
- Deploy step and its changelog entry, 2026-12-23 — the folder form came first so the site could be checked online, and the domain step changes "that one setting" — `docs/roadmap/x-m01-back-online/x-03-deploy-to-github-pages.md`, `docs/roadmap/changelog/2026-12-23-deploy-to-github-pages.md`
- The code — an unset or empty value already means `/`, so the workflow setting has no effect now — `sitePath.js:1`
- The tests — build the whole site once for each form — `src/build.test.js:15-18`
- `code-design` skill, `yagni` — build only what the current requirement needs — `.claude/skills/code-design/SKILL.md`
- Backlog — already lists clean-ups of unused code and files under "Small jobs" — `docs/roadmap/backlog.md`
- An earlier review, 2026-12-23 — timed one build at 4.5 to 5.2 seconds, on Node 22 rather than the pinned version. I didn't time it again — `.claude/decision-maker/archive/2026-12-23-claude-m01-static-site.md`, entry 19
- Checked with nothing relevant: `principles.md` (no rules yet), `context.md`. The branch has no PR yet.

**Agent confidence:** 80 — the doc fix and keeping the workflow setting are well supported. The backlog item is my judgement: a wish to keep the folder form for good, in case the domain is ever dropped, would remove it.

**From:** design and clarity, Low, confidence 80

**User's call:** auto-accepted

**Learned:** no

## 6. Should verifying the domain become a job for the owner before the custom domain is set, or stay an optional note with better timing?

**Context:** Visitors see no difference. Verifying proves to GitHub that the owner controls `keyboardsanddice.com`, so no other GitHub account can publish a site on it. It means adding one TXT record at GoDaddy and clicking Verify, and the record can take up to 24 hours to show. Until the domain moves, `www.keyboardsanddice.com` shows an error.

**Before this change:** The step didn't mention verifying.

**What this change does:** It adds a last note saying GitHub recommends verifying, and that it's "optional, and can be done at any time".

**Issue:** This is real. GitHub's docs do recommend verifying before adding the domain to the repo, so "at any time" leaves out half of their advice. The risk during the four jobs is small, because job 1 claims the address before any DNS record points at GitHub. The larger risk is in the fallback. Clicking Remove takes the claim away while `www` already points at GitHub, and GitHub's docs name that as the way a domain gets taken over.

**Call:** fix

**Kind:** engineering

**Proposed:** Keep it as an optional note and correct the timing. Don't add a by-hand job. Replace the last bullet with:

> - GitHub also recommends [verifying the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) on the owner's account, ideally before job 1, so nobody else can use it on GitHub Pages. It's optional and can take up to 24 hours, so the jobs above don't have to wait for it: job 1 claims the address before the DNS change. Do it before ever clicking Remove next to the custom domain, because by then the address points at GitHub and someone else could claim it. Keep the TXT record it adds at GoDaddy.

The fallback in finding 1 then starts with verifying. The owner can do the four jobs straight away, and is told to verify at the one point where it matters most.

**Why:** The coordinating session asked for the by-hand jobs to be corrected where GitHub's docs say otherwise, so the timing should be fixed. A new first job goes further than that. The list is "in this order", so it could hold up a site that's down today by as much as a day. The roadmap rules also say a step isn't finished until every by-hand job is checked, so an optional job there would leave it unclear when the step is done. Choosing the note over a job is my judgement, because no source gives the owner's view.

**Found while deciding:**
- GitHub's docs on managing a custom domain, read 2026-12-23 — recommends verifying before adding the domain to the repo. Separately, says to add the domain on GitHub before changing DNS — https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- GitHub's docs on verifying — takeovers can happen when a change unlinks the domain while DNS still points at GitHub and it isn't verified. Verifying covers `www` too, needs a TXT record, can take up to 24 hours, and the record must stay — https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages
- The step — job 1's order is there to prevent a takeover, the fallback uses Remove, and the last note says "at any time" — `docs/roadmap/x-m01-back-online/x-04-move-the-domain.md:15`, `:27`, `:28`
- Roadmap rules — by-hand jobs must all be checked before a step is finished — `docs/roadmap/CLAUDE.md`, "Marking work done"
- Live check, 2026-12-23 — `www` still points at Heroku and answers 503, so the site is down at its real address today
- Checked with nothing relevant: principles (no rules yet), context, archive, changelog, earlier PRs. This branch has no PR.

**Agent confidence:** 72 — the timing correction is well supported. The user might prefer GitHub's recommended order as a real first job, even if it takes longer.

**From:** design and correctness, Low, confidence 85

**User's call:** auto-accepted

**Learned:** no

## 8. What should tell the owner that job 4, turning on "Enforce HTTPS", can be done?

**Context:** Once `www.keyboardsanddice.com` points at GitHub, GitHub checks the DNS records and then asks for a security certificate. After that, the owner can tick "Enforce HTTPS", and visitors who use `http://` are sent to `https://`. The bare domain, `keyboardsanddice.com`, stays at GoDaddy.

**Before this change:** Job 4 said to turn it on "when GitHub says the domain is ready, which can take a day".

**What this change does:** It now says to turn it on when the settings "say the DNS check passed", and that it can take up to 24 hours before GitHub lets you.

**Issue:** This is real, and the stronger reason isn't the one the reviewer gave. GitHub's docs say the DNS check comes first, and only then is a certificate requested. So a passed check doesn't mean the box is available. People report a successful check with the box still unavailable.

The reviewer's point is plausible but not confirmed. GitHub does have a warning that names a domain "and its alternate name", and it does try to secure the bare domain when `www` is set. I couldn't confirm that the settings page shows a warning in this exact setup. Either way, the owner could wait for the wrong sign, or change records that job 3 says to leave alone.

**Call:** fix

**Kind:** engineering

**Proposed:** Make job 4 depend on the box itself:

> 4. When the "Enforce HTTPS" box on the same page can be ticked, tick it. That can take up to 24 hours, because GitHub has to check the DNS and then make a certificate. If the page warns about `keyboardsanddice.com` without `www`, ignore it as long as the box can be ticked. If the box is still unavailable after a day, see "Additional information" below.

The owner then has one clear sign to look for. The fallback in finding 1 uses the same sign, so the two fit together.

**Why:** The box is what the owner has to use, so its state is right whatever the messages around it say. GitHub's docs support both the order and the 24 hours. The warning is written as "if", so the step doesn't claim something nobody has checked.

**Found while deciding:**
- GitHub's docs on HTTPS, read 2026-12-23 — the DNS check runs first, then a certificate is requested, and a check mark appears by the domain when that finishes — https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https
- GitHub's docs on managing a custom domain — it can take up to 24 hours before "Enforce HTTPS" is available — https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- GitHub's docs on custom domains — when `www` is set, GitHub automatically tries to secure the bare domain too — https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- GitHub's changelog, 2021-04-08 — it asks for a certificate for both names when DNS is set up for both, and can ask for only the configured one. This suggests `www` alone is enough — https://blog.github.com/changelog/2021-04-08-github-pages-can-now-automatically-secure-the-www-variant-of-your-custom-domain/
- GitHub community discussion, January 2026 — the DNS check was successful but the box stayed unavailable. A reply says it needs the certificate first — https://github.com/orgs/community/discussions/184514
- GitHub community discussion — quotes the settings warning "Both … and its alternate name are improperly configured". There the bare domain was the one configured, so it isn't the same setup — https://github.com/orgs/community/discussions/42730
- Live check, 2026-12-23 — the bare domain's `A` records aren't GitHub's, and the step leaves them that way
- Checked with nothing relevant: principles (no rules yet), context, archive, changelog. This branch has no PR. Not available: the repo's Pages settings, which this session can't open.

**Agent confidence:** 85 — GitHub's docs support waiting for the box rather than the DNS check. The part about ignoring a warning rests on a message I couldn't see, so the user might want that sentence left out.

**From:** correctness, Low, confidence 50

**User's call:** auto-accepted

**Learned:** no
