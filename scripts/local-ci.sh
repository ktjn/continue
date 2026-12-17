#!/usr/bin/env bash
# Local replacement for the test-relevant jobs that used to run in GitHub
# Actions (.github/workflows/pr-checks.yaml, cli-pr-checks.yml), now that CI
# is disabled to save Actions minutes. Mirrors their steps 1:1 where
# possible.
#
# Excluded on purpose (need infra/secrets this script doesn't set up):
#   - vscode/jetbrains E2E suites (packaged build + IDE sandbox)
#   - cli e2e tests and smoke-api (needs ANTHROPIC_API_KEY/CONTINUE_API_KEY)
#
# Usage: ./scripts/local-ci.sh [component ...]
#   No args: run everything.
#   Args: only run the named components (prettier, core, gui, binary, vscode,
#   cli, packages).
set -uo pipefail

cd "$(dirname "$0")/.."

FAILURES=()
SELECTED=("$@")

should_run() {
  [ "${#SELECTED[@]}" -eq 0 ] && return 0
  for s in "${SELECTED[@]}"; do
    [ "$s" = "$1" ] && return 0
  done
  return 1
}

run_step() {
  local name="$1" dir="$2" cmd="$3"
  echo
  echo "=== $name ==="
  if (cd "$dir" && eval "$cmd"); then
    echo "--- PASSED: $name"
  else
    FAILURES+=("$name")
    echo "--- FAILED: $name"
  fi
}

if should_run prettier; then
  run_step "prettier check" "." \
    'npx prettier --check "**/*.{js,jsx,ts,tsx,json,css,md}" --ignore-path .gitignore --ignore-path .prettierignore'
fi

if should_run core; then
  run_step "core: typecheck" "core" "npx tsc --noEmit"
  run_step "core: lint" "core" "npm run lint"
  run_step "core: jest tests" "core" "npm test"
  run_step "core: vitest" "core" "npm run vitest"
fi

# gui, vscode and cli all consume core via a file:/symlink dependency on its
# compiled dist output (not raw source) - build it once up front.
if should_run gui || should_run vscode || should_run cli; then
  run_step "core: build (dist output consumed by gui/vscode/cli)" "core" "npm run build"
fi

if should_run gui; then
  run_step "gui: typecheck" "gui" "npx tsc --noEmit"
  run_step "gui: lint" "gui" "npm run lint"
  run_step "gui: tests" "gui" "npm test"
fi

if should_run binary; then
  run_step "binary: typecheck" "binary" "npx tsc --noEmit"
fi

if should_run vscode; then
  run_step "vscode: typecheck" "extensions/vscode" "npm run write-build-timestamp && npx tsc --noEmit"
  run_step "vscode: lint" "extensions/vscode" "npm run lint"
  run_step "vscode: vitest" "extensions/vscode" "npm run vitest"
fi

if should_run cli; then
  run_step "cli: lint" "extensions/cli" "npm run lint"
  run_step "cli: smoke tests" "extensions/cli" "npm run test:smoke"
  run_step "cli: unit tests" "extensions/cli" "npm test"
fi

if should_run packages; then
  for pkg_dir in packages/*/; do
    [ -f "${pkg_dir}package.json" ] || continue
    pkg_name=$(basename "$pkg_dir")
    run_step "packages/$pkg_name: tests" "$pkg_dir" "npm test"
  done
fi

echo
echo "================================="
if [ "${#FAILURES[@]}" -eq 0 ]; then
  echo "All checks passed."
  exit 0
else
  echo "FAILED (${#FAILURES[@]}):"
  for f in "${FAILURES[@]}"; do
    echo "  - $f"
  done
  exit 1
fi
