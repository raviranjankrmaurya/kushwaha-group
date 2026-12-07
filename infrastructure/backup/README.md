# Backup and restore

## What to back up

1. PostgreSQL — the business's only irreplaceable asset.
2. Object storage (images and documents) — versioning on, so a mistaken delete is
   recoverable.
3. Configuration — `.env` values live in a secret manager; back that up with the same care.

## Daily

`pg-backup.sh` writes a compressed custom-format dump, verifies it with `pg_restore --list`,
then prunes files older than the retention window. Copy it off the host (object storage,
different region).

## Quarterly restore drill

```bash
createdb kushwaha_restore_test
pg_restore --dbname=kushwaha_restore_test --no-owner kushwaha-<stamp>.dump
DATABASE_URL=jdbc:postgresql://localhost:5432/kushwaha_restore_test \
  mvn -f backend/spring-api/pom.xml flyway:validate
# start the API against the restored database and compare the booking count
```

Record the date, the row counts and who ran it. An untested backup is a hope.
