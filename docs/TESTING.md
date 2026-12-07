# Testing

## What runs today

| Suite | Command | Covers |
|---|---|---|
| Java unit | `cd backend/spring-api && mvn -B test` | Phone normalisation, booking reference format, JWT claims and key validation |
| TypeScript | `npm run typecheck` | Every workspace package, strict mode |
| Frontend build | `npm run build --workspaces` | Both apps compile, routes render at build time |
| SQL syntax | `python3 scripts/dev/check-migrations.py` | Every migration parses as PostgreSQL |
| Rust unit | `cd rust && cargo test --workspace` | Money rounding, profit allocation, utilisation, stock invariants, CSV import, conflicts, Indian grouping |

Latest verified run in this environment: 20 Java tests passing, both Next.js apps
building, 5 migrations parsing. The Rust suite is written but **not compiled** here — see
`PROJECT_STATUS.md`.

## Conventions

- A test name states the behaviour, not the method: `issuing_more_than_the_lot_holds_is_rejected`.
- One assertion theme per test; use parameterised tests for input families (phone formats).
- Tests never need a database. Anything that does is tagged `integration` and excluded by
  default (`mvn verify -Pintegration` when a database exists).
- Never assert on log output. Never sleep.

## Not covered yet (honest gaps)

- No end-to-end browser test: the booking form → API → admin status change path is
  verified by hand today. Playwright arrives with Phase 4.
- No contract test between `frontend/packages/types` and the Java DTOs; they are kept in
  sync by review.
- No load test. The first one should target `/api/v1/public/bookings`.
- No migration test against a live PostgreSQL in CI yet (the workflow has the service
  block, but the repository has not run it).

## Adding a test for a new endpoint

1. Validation: a unit test for each rule that can fail (bad phone, inverted date).
2. Authorisation: a slice test with a token lacking the permission, expecting 403.
3. Happy path: one test that asserts the response body shape the frontend consumes.
