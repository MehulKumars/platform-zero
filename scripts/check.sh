#!/usr/bin/env bash
# The quick check: types, unit tests, pictures and the course map. GitHub and the push guard run exactly this.
# GitHub also runs every program and exercise that a change touches, and tries the real pages. See scripts/ci-plan.ts.
#   bash scripts/check.sh         the quick check, about two minutes
#   bash scripts/check.sh --all   then everything GitHub will run for this branch. It needs Chrome, and can take an hour.
set -euo pipefail
cd "$(dirname "$0")/.."
# Install again only when the lockfile has changed since the last time.
[[ node_modules/.package-lock.json -nt package-lock.json ]] || npm ci
# The tests run real programs, so they need the compilers. Making them takes two minutes and Go 1.27, once.
[[ -f public/tc/go/pkgs.json || -f dist/tc/go/pkgs.json ]] || npm run toolchains
npm run typecheck
npm test
python3 scripts/frames.py --check
node scripts/verify-content.ts --map

# Mistakes in workflows and scripts, wherever these two tools are installed. GitHub always has them.
# To have actionlint here too: pip install -r scripts/lint.txt
if command -v actionlint >/dev/null; then actionlint; fi
if command -v shellcheck >/dev/null; then shellcheck scripts/*.sh scripts/film/*.sh .githooks/pre-push; fi

[[ "${1:-}" == --all ]] || exit 0
npm run build
plan=$(EVENT=local BASE="$(git merge-base origin/main HEAD)" node scripts/ci-plan.ts)
# The quick check has just run, so it is left out of the list.
commands=$(node -e 'for (const c of JSON.parse(process.argv[1])) if (c.run !== "bash scripts/check.sh") console.log(c.run)' "${plan#checks=}")
failed=()
while IFS= read -r command; do
  [[ -n "$command" ]] || continue
  echo "== $command"
  bash -c "$command" </dev/null || failed+=("$command")
done <<<"$commands"
if ((${#failed[@]})); then
  printf 'Failed: %s\n' "${failed[@]}" >&2
  exit 1
fi
