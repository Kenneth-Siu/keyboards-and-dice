#!/bin/bash
set -euo pipefail

hook_input="$(cat)"
line_start_in_json='(\\n|": ?")'
missing_headings=()
for heading in "## Decisions" "## Shape"; do
  if ! grep -qE "$line_start_in_json$heading" <<< "$hook_input"; then
    missing_headings+=("$heading")
  fi
done

if [ ${#missing_headings[@]} -gt 0 ]; then
  missing_list="$(printf '`%s` or ' "${missing_headings[@]}")"
  echo "The plan has no ${missing_list% or } heading. Restructure it in the write-plan skill's format (Decisions, then Shape, then Steps) rather than restating it." >&2
  exit 2
fi
