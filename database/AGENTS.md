# database/AGENTS.md

## Purpose
The database as a deliverable: migration index, read models, seeds policy, ER notes.

## Responsibilities
Document the schema; hold views the Rust service reads; state the no-fake-data policy.

## Structure
`migrations/` (index + notes; executable files live in the Spring app), `seeds/`,
`views/`, `documentation/`.

## Technology
PostgreSQL 15+, Flyway, SQL views.

## Important files
`views/001_read_models.sql`, `documentation/ER.md`, `seeds/README.md`,
`docs/DATABASE.md`.

## Interfaces
Views consumed by `analytics-service`.

## Tables
See `docs/DATABASE.md`.

## Dependencies
Migrations in `backend/spring-api/src/main/resources/db/migration`.

## Environment variables
`DATABASE_URL`, `DATABASE_URL_RUST`.

## Run
`psql "$DATABASE_URL" -f views/001_read_models.sql` after the API has migrated.

## Test
`python3 scripts/dev/check-migrations.py` parses every migration as PostgreSQL.

## Status
Five migrations written and syntax-checked; never executed against a server.

## Known issues
ERP, finance and AI tables not yet migrated (names reserved in `docs/DATABASE.md`).

## Pending
Migrations V6+ for farming, warehouse, workshop, products, finance, employees, AI.

## Next recommended task
Run the five migrations on a real PostgreSQL, then add the ERP migrations.

## Decisions
varchar + CHECK instead of enum types. Soft delete with partial unique indexes.
Migrations are append-only.
