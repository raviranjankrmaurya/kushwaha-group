#!/usr/bin/env bash
# Nightly PostgreSQL backup for a self-managed database.
# Managed PostgreSQL (R2/DO/RDS) already does this — use their snapshots instead.
#
# Usage:  DATABASE_URL=postgres://... BACKUP_DIR=/var/backups/kushwaha ./pg-backup.sh
# Cron:   15 2 * * * /opt/kushwaha/pg-backup.sh >> /var/log/kg-backup.log 2>&1
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must be set}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
FILE="${BACKUP_DIR}/kushwaha-${STAMP}.dump"

mkdir -p "$BACKUP_DIR"

echo "[$(date -u +%FT%TZ)] starting backup to ${FILE}"
pg_dump --format=custom --compress=9 --no-owner --no-privileges \
        --file="$FILE" "$DATABASE_URL"

# A dump that cannot be listed is not a backup.
pg_restore --list "$FILE" > /dev/null
SIZE="$(du -h "$FILE" | cut -f1)"
echo "[$(date -u +%FT%TZ)] backup ok (${SIZE})"

# Retention: delete only files this script created.
find "$BACKUP_DIR" -name 'kushwaha-*.dump' -type f -mtime "+${RETENTION_DAYS}" -print -delete

echo "[$(date -u +%FT%TZ)] done"
