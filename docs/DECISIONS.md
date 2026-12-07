# Decisions

One entry per choice that would be expensive to reverse. Newest last.

## D-001 — npm workspaces instead of pnpm (2026-12-07)

**Choice:** the JavaScript workspace uses npm workspaces (`workspaces` in the root
`package.json`).
**Why:** pnpm exhausted the heap on the 2 GB development container used to build this
foundation, while npm installed and built both apps without tuning. npm also ships with
Node, so the owner needs one tool fewer.
**Consequence:** no `pnpm-workspace.yaml`, no `workspace:*` protocol (`"*"` links local
packages). If the team later moves to pnpm, add the workspace file and convert the
specifiers in one commit.

## D-002 — Flyway owns the schema; Hibernate is `ddl-auto: none` (2026-12-07)

**Choice:** `spring.jpa.hibernate.ddl-auto: none`, not `validate`.
**Why:** `validate` is stricter, but this environment had no PostgreSQL server to prove
the mappings match. Shipping `validate` would have risked the owner's very first start
failing on a column-name mismatch. `none` guarantees Hibernate never touches the schema.
**Consequence:** drift is caught by tests and review, not at boot. Switch to `validate`
once a real database has run the migrations and the mappings are confirmed.

## D-003 — Access token in memory, refresh token in an httpOnly cookie (2026-12-07)

**Choice:** the admin app keeps the access token in a React ref; the refresh token is an
httpOnly cookie scoped to `/api/v1/auth`.
**Why:** `localStorage` is readable by any XSS; a cookie-only session needs CSRF
protection. This split avoids both, at the cost of one refresh call after a page reload.
**Consequence:** a hard reload briefly shows a skeleton while `/auth/refresh` runs.

## D-004 — Next.js rewrites instead of CORS for the browser path (2026-12-07)

**Choice:** both apps proxy `/api/v1/*` to the API.
**Why:** cookies stay same-origin, so `SameSite=Lax` and secure cookies behave the same
in development and production, and the browser never needs a preflight.
**Consequence:** the frontend servers must know `INTERNAL_API_URL`; a server-side fetch
cannot use the public origin.

## D-005 — Money as integer paise in Rust (2026-12-07)

**Choice:** `business-engine::Money` wraps `i64` paise; `BigDecimal` in Java.
**Why:** floating point rupees produce rounding drift in reports that must tie out to the
ledger. Integers with explicit half-up rounding are auditable.
**Consequence:** every boundary converts once (rupees ↔ paise) and nothing else divides.

## D-006 — Rust services are read-only (2026-12-07)

**Choice:** Rust reads SQL views; the Java API is the only writer.
**Why:** two writers on one schema without a distributed transaction is how stock and
profit figures stop agreeing.
**Consequence:** anything needing a write stays in Java until there is a proven reason
and a documented contract.

## D-007 — Enum-like columns as varchar + CHECK (2026-12-07)

**Choice:** no PostgreSQL `ENUM` types.
**Why:** adding a value to a PG enum needs `ALTER TYPE`, which cannot run inside some
transaction contexts and complicates rollback.
**Consequence:** a new status is a one-line migration.

## D-008 — No business seed data, ever (2026-12-07)

**Choice:** migrations carry reference data only (roles, permissions, site brand strings).
**Why:** invented rates and horsepower become "the truth" the moment they appear in a UI,
and the owner then has to hunt them down.
**Consequence:** every screen has an honest empty state; the dashboard shows zeros until
real records exist.

## D-009 — In-memory login throttle instead of Redis (2026-12-07)

**Choice:** a `ConcurrentHashMap` counter in `LoginThrottle`.
**Why:** Redis would be infrastructure to run, monitor and pay for, for one admin user.
**Consequence:** the counter resets on restart and is per instance. Replace it when the
API runs more than one replica, or move the limit to the reverse proxy.

## D-010 — Bhojpuri draft is marked for review (2026-12-07)

**Choice:** the Bhojpuri dictionary is written but flagged as a draft in code and status.
**Why:** regional usage differs by block; machine-translated Bhojpuri reads wrong to a
local customer.
**Consequence:** a native speaker from the Rohtas area must review it before launch.
