# Let the security check merge by itself

[The security check](x-03-security-check.md) merges its own pull request, which publishes the site, when every check passes and the update leaves the built site exactly the same.

## Acceptance criteria

- The check builds the site with and without the update, and compares every built file. The build without the update is made in a copy the updated packages never touch. The comparison runs outside both copies, once everything in them has stopped.
- It merges only when every check passes and the built files are all the same. Otherwise it leaves the pull request open for the owner, saying what failed or which files differ.
- When only some of the fixes change the built files, it leaves those out and merges the rest. Then it opens a pull request for the ones left out, for the owner.
- The session merges only by running a merge script, never with another command. The script checks for itself that the tests passed and the files are the same, merges exactly what was tested, and refuses if `main` has changed since.
- If its pull request from an earlier week holds the same update, it tests that update again. If it can now be merged, a new pull request replaces the earlier one and is merged. Otherwise the earlier one stays open. This changes the rule in [step 03](x-03-security-check.md), from when the check couldn't merge.
- A built file changed, added or removed on purpose stops the merge. So do a failed check and a `main` that has moved.
- The session never merges anyone else's pull request.
- After a merge, it waits for the deploy and says whether it worked.
- The root `CLAUDE.md` says this check may merge its own pull request, under "Where to commit" and "Who merges". `.claude/workflow.md` describes it as a third way of working.

## Additional information

- The owner chose that the check merges by itself. A merge publishes the site, so when the check isn't sure, it doesn't merge.
- **Why comparing the built files works:** the site is plain files. If an update leaves them all the same, nothing can change for a visitor. On 26 December 2026, two builds of the same code in different folders were the same, file for file.
- **Known risks:** `main` has no branch protection, so nothing on GitHub stops the session merging another way. The rule is an instruction. A harmful version could also be missed after 7 days and a read of its code. It could do little while being tested, but a merged one would run in the deploy, which builds the site. `main` could also move in the second or two between the script's last look and the merge, because GitHub can't insist on `main`'s commit when it merges. The deploy still runs every check on the result, and the script says when it happened.
- **What was tried on 26 December 2026:** a real update in a scratch copy, and a stand-in for GitHub for the merge, the deploy and each refusal. Merging on GitHub itself hasn't been tried. [The weekly schedule](06-weekly-schedule.md) asks the first run to report on it.
