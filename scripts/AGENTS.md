# scripts/AGENTS.md

## Purpose
Small, safe helpers for development, database work and deployment.

## Responsibilities
Automate repeated commands; never hide a destructive action behind a friendly name.

## Structure
`dev/`, `database/`, `deployment/`.

## Technology
Bash and Python 3.12. No dependencies beyond the standard library.

## Important files
`dev/check-migrations.py` — parses every migration as PostgreSQL, exits non-zero on a
syntax error. `database/apply-views.sh` — applies the read models.

## Interfaces
CLI only. Every script prints what it will do before doing it.

## Database tables
None.

## Dependencies
`psql` for the database scripts; Python for the checks.

## Environment variables
`DATABASE_URL`, `DATABASE_URL_RUST`.

## Run
`python3 scripts/dev/check-migrations.py`

## Test
Run each script with no arguments: it must print usage and exit non-zero, not do damage.

## Status
Migration check and view application implemented.

## Known issues
None.

## Pending
A seed loader for demo environments (explicitly non-production), a release tagging script.

## Next recommended task
Add a script that boots the API against a throwaway database for CI.

## Decisions
Bash + Python only, so a fresh machine needs nothing installed beyond the runtime.
