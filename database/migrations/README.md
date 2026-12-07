# Migrations

The executable files are in `backend/spring-api/src/main/resources/db/migration` — Flyway
runs from the application classpath, so keeping a second copy here would create two truths.

| Version | Purpose |
|---|---|
| V1 | identity, access control, audit trail |
| V2 | CMS core: media, pages, sections, hero slides, services, navigation, settings |
| V3 | machinery: types, machines, specs, rates, images, usage, maintenance, fuel |
| V4 | customers and bookings with status history and assignments |
| V5 | reference data: roles and permissions |

## Rules

1. **Append-only.** Never edit a migration that has run anywhere. Add a new one.
2. One migration per pull request, named `V<n>__snake_case_description.sql`.
3. Every table: primary key, `created_at`, `updated_at`, explicit foreign keys, indexes on
   the columns you filter or sort by.
4. Enumerations are `varchar` + `CHECK`, not PostgreSQL enum types.
5. Update `docs/DATABASE.md` in the same pull request.
6. Run `python3 scripts/dev/check-migrations.py`, then the migration itself against a real
   database — the syntax check cannot see a missing column.
