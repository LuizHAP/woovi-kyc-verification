#!/usr/bin/env bash
# PostToolUse hook: lint the file Claude just wrote so boundary and naming violations surface immediately.
set -euo pipefail
file=$(jq -r '.tool_input.file_path // empty')
[[ -z "$file" ]] && exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
case "$file" in
  "$root"/src/*.ts|"$root"/src/*.tsx) ;;
  *) exit 0 ;;
esac
[[ -f "$file" ]] || exit 0
if ! output=$(cd "$root" && npx --no-install eslint --no-warn-ignored "$file" 2>&1); then
  echo "ESLint (architecture boundaries, naming, React rules) failed for ${file#"$root"/}:" >&2
  echo "$output" >&2
  echo "Fix it following AGENTS.md > Folder layout and import direction." >&2
  exit 2
fi
