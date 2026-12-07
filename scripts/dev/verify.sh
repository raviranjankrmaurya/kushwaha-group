#!/usr/bin/env bash
# Everything that can be checked without a database.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

echo "== migration syntax =="
python3 scripts/dev/check-migrations.py

echo "== backend tests =="
(cd backend/spring-api && mvn -B -q test)

echo "== frontend typecheck =="
npm run typecheck

echo "== frontend build =="
NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS="--max-old-space-size=900" npm run build --workspaces

echo "== rust tests (skipped when cargo is absent) =="
if command -v cargo > /dev/null 2>&1; then
  (cd rust && cargo test --workspace)
else
  echo "cargo not installed — Rust tests NOT run"
fi

echo
echo "all available checks passed"
