#!/usr/bin/env bash
# Applies the read-model views used by the analytics service.
# Run AFTER the API has applied the Flyway migrations.
set -euo pipefail

: "${DATABASE_URL_RUST:?DATABASE_URL_RUST must be set (postgres://user:pass@host/db)}"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
VIEWS="${ROOT}/database/views"

for file in "${VIEWS}"/*.sql; do
  echo "applying ${file##*/}"
  psql "$DATABASE_URL_RUST" -v ON_ERROR_STOP=1 -f "$file"
done

echo "read models applied"
