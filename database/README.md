# database

PostgreSQL schema assets. The executable migrations live with the application, in
`backend/spring-api/src/main/resources/db/migration`, because Flyway runs from there.

| Folder | Contents |
|---|---|
| `migrations/` | index of migrations and the rules for adding one |
| `seeds/` | policy: reference data only, never business data |
| `views/` | read models for the analytics service |
| `documentation/` | ER map |

```bash
# after the API has migrated
psql "$DATABASE_URL_RUST" -f database/views/001_read_models.sql
python3 scripts/dev/check-migrations.py      # syntax check before committing
```

Read `docs/DATABASE.md` for the tables, constraints and conventions.
