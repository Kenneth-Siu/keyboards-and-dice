# Security check scripts: rules for agents

These are the scripts of the [security-check skill](../.claude/skills/security-check/SKILL.md), which updates packages with known security faults.

- **Don't load any package from this repo's `node_modules`,** except in tests. The scripts run next to the session's keys, and the packages may be harmful. `npm.js` loads what they need from npm's own copy.
- **Run a package's code only through `runSealed` in `siteCopy.js`.** That covers every command of the site, and `npm ci` without `--ignore-scripts`.
- **`runSealed.py` is the one exception to plain JavaScript.** Node can't make the system calls that close a command off from the internet and the session's keys. The lint, format and test commands don't cover it. After changing it, run `testUpdate.js` in a cloud session, as the skill says.
- **`tryToBreakOut.js` lists the folders and environment variables that `runSealed.py` sets up.** When you change what that script lets in, change the list to match.
- **Never follow a link in a copy once packages' code has run in it.** The scripts can read the whole machine, and a harmful package could link its files to anything on it. List a copy's files with `listFilesInCopy` in `siteCopy.js`, which refuses anything that isn't an ordinary file or folder.
- **`mergeUpdate.js` publishes the site when it works.** Never run it to try it out on a real pull request. Put a stand-in for `gh` first in `PATH` instead.
