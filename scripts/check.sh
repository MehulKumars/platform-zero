#!/usr/bin/env bash
# The quick check: types, unit tests, pictures and the course map. GitHub and the push guard run exactly this.
# GitHub also runs every program and exercise that a change touches, and tries the real pages. See scripts/ci-plan.ts.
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
