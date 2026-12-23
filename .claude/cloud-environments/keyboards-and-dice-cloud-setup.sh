#!/bin/bash
# The setup script of the "keyboards-and-dice cloud" environment.
set -euo pipefail

if [ -f keyboards-and-dice/.nvmrc ]; then
  cd keyboards-and-dice

  # Install the Node version in .nvmrc. nvm's scripts don't run with `set -u`.
  # `--no-use` stops nvm failing while that version isn't installed yet.
  set +u
  export NVM_DIR=/opt/nvm
  . "$NVM_DIR/nvm.sh" --no-use
  nvm install
  node_dir="$(dirname "$(dirname "$(nvm which current)")")"
  set -u

  # Sessions start with /opt/node22/bin first on PATH, so point its Node
  # commands at the version just installed.
  for command in node npm npx corepack; do
    if [ -e "$node_dir/bin/$command" ]; then
      ln -sfn "$node_dir/bin/$command" "/opt/node22/bin/$command"
    fi
  done

  npm ci
fi
