# Contributing

## Branching

- `main` is always deployable.
- Work on `feat/<scope>-<short-desc>`, `fix/<scope>-<short-desc>`, `docs/<scope>`.
- One logical change per pull request.

## Commits

Conventional Commits, imperative mood:

```
feat(bookings): add status history on transition
fix(auth): rotate refresh token before expiry check
docs(database): document booking_status_history indexes
```

The body lists what you verified (`mvn verify`, `pnpm -r build`, ...).

## Definition of done

1. Builds: `mvn -B verify`, `pnpm -r build`, `cargo test --workspace` (as applicable).
2. Tests cover the new behaviour, including the failure path.
3. `docs/` and the module `AGENTS.md` reflect the change.
4. `docs/PROJECT_STATUS.md` updated.
5. No secrets, no invented business data, no dead UI controls.

## Schema changes

- One new Flyway migration per pull request, append-only, never edited after merge.
- Name: `V<n>__<snake_case_description>.sql`.
- Update `docs/DATABASE.md` in the same pull request.
- Every table: primary key, `created_at`, `updated_at`, explicit foreign keys and
  indexes for the columns you filter or sort on.

## Code review checklist

- Validation exists server-side, not only in the form.
- Authorisation checked in the backend.
- Money uses `BigDecimal`; no floating point.
- Errors return `ProblemDetail` with a stable `type` URI.
- No `TODO` left for required behaviour.
