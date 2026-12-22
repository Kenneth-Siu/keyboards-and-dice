#!/bin/bash
# Blocks ExitPlanMode when the plan is missing the headings the write-plan skill requires.
set -euo pipefail

hook_input="$(cat)"
missing_headings=()
for heading in "## Decisions" "## Shape"; do
  if ! grep -qF "$heading" <<< "$hook_input"; then
    missing_headings+=("$heading")
  fi
done

if [ ${#missing_headings[@]} -gt 0 ]; then
  missing_list="$(printf '`%s` and ' "${missing_headings[@]}")"
  echo "The plan has no ${missing_list% and } heading. Restructure it in the write-plan skill's format (Decisions, then Shape, then Steps) rather than restating it." >&2
  exit 2
fi
