#!/bin/sh
# Runs the visual tests in the official Playwright image, so screenshots are
# rendered exactly as in CI. Arguments are passed to Playwright, for example:
#   ./scripts/visual.sh --update-snapshots
set -e
cd "$(dirname "$0")/.."
version=$(node -p "require('./package-lock.json').packages['node_modules/@playwright/test'].version")
# node_modules lives in a volume, so the Linux install never touches the local one.
exec docker run --rm --init --ipc=host \
  -v "$PWD":/work -v rafciod-visual-node-modules:/work/node_modules -w /work \
  "mcr.microsoft.com/playwright:v${version}-noble" \
  sh -c 'npm ci --no-audit --no-fund --silent && npx playwright test --project=visual --reporter=list "$@"' sh "$@"
