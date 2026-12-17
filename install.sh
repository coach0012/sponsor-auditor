#!/usr/bin/env bash
# Run from the root of pharos-sponsored-tx-challenge-starter-kit (v0.20.0 or newer) after unzipping.
set -euo pipefail
[ -f lib/sponsored_step.mjs ] || { echo "Run this from the starter kit root."; exit 1; }
npm pkg set scripts.audit="node audit/audit.mjs" scripts.audit:live="node audit/audit.mjs --broadcast" \
  scripts.test:auditor="node --test test/auditor.judge.test.mjs" >/dev/null
echo "Installed. Try: npm run test:auditor && npm run audit"
