# The "keyboards-and-dice cloud" environment

Cloud sessions for this repo run in this environment. Its real settings are on claude.ai, and the files here are copies kept in step by hand. Nothing reads them, so changing one doesn't change the environment. When you change either side, change the other to match.

- **Network access:** unrestricted.
- **Environment variables:** none.
- **Setup script:** [keyboards-and-dice-cloud-setup.sh](keyboards-and-dice-cloud-setup.sh). It installs the Node version in `.nvmrc`, makes it the one sessions use, and runs `npm ci`.
