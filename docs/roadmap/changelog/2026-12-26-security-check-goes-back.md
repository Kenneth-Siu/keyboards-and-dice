# 2026-12-26: The security check tests a waiting update again

[Merging by itself](../m04-secure-packages/x-04-merge-by-itself.md) now covers two cases the plan had left out. Claude settled both while building the step, without asking the owner.

- **A pull request that's still open from an earlier week is tested again,** and replaced and merged if that's now safe. [The security check](../m04-secure-packages/x-03-security-check.md) used to leave it alone when the update was the same. A safe fix held up by a passing problem, such as GitHub being slow, would have waited for the owner for good.
- **After merging the fixes that leave the site the same, the check goes back for the ones that don't,** and opens a pull request for the owner. Otherwise those could be put off every week that brought another safe fix.
