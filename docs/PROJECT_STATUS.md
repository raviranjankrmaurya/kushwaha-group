# Project status

Last updated: 2026-12-10. Written by the agent that built Phases 0–2, updated after the
first green CI run.
This file is the authority on what works. If code and this file disagree, the code is
wrong until this file is updated deliberately.

## Verified

Every line below was executed by CI (`.github/workflows/ci.yml`) on the `main` branch,
not claimed by hand.

| Check | How | Result |
|---|---|---|
| Java tests | `mvn -B verify`, JDK 21 | **27 tests, 0 failures** |
| Frontend typecheck + build | `npm ci`, `npm run typecheck`, `npm run build --workspaces`, Node 20 | **passes**, 23 website routes + 7 admin routes |
| **Migrations against real PostgreSQL 16** | `flyway:migrate` then `flyway:validate` against a PostgreSQL 16 service | **all 5 applied and validated** |
| Read models | `psql -f database/views/001_read_models.sql` | **both views created** |
| Rust compile | `cargo test --workspace` | **compiles, 39 tests pass** |
| Rust lints | `cargo clippy --workspace --all-targets -- -D warnings` | **clean** |

The migrations running against a real server is the important one: it proves the SQL,
the constraints, the partial indexes and the seed of roles and permissions are all valid,
and that Flyway's checksums agree.

## What CI caught (all fixed, all real)

Writing code without a compiler or a database meant the first run found genuine bugs:

| Bug | Consequence if shipped |
|---|---|
| `NaiveDate::with_day` used without importing `Datelike` | the analytics service did not compile |
| Import accepted rows under a wrong header | columns read in the wrong order, silently |
| Lot value divided by 1 000 instead of 1 000 000 | every grain lot valued **a thousand times** too high |
| Two report tests asserted ungrouped, unquoted output | would have "fixed" the renderer to produce invalid CSV |
| Dead `MachineRow` struct | build failed under `-D warnings` |

## Still not verified

| Item | Why | What to do |
|---|---|---|
| The API has never started | Needs a database it can reach at boot; CI migrates with the Flyway plugin but does not boot the app | Run `docker compose up -d postgres && mvn spring-boot:run` once |
| Admin dashboard against live data | Same reason: sign-in needs the running API | Sign in and confirm the counters and the booking status dropdown |
| Booking journey end to end | Same | Submit the form on `/en/book`, confirm the row appears in the admin |
| Docker images | Not built in CI yet | `docker compose --profile services build` |
| `cargo fmt` | The tree has not been through rustfmt; the CI step reports without blocking | `cargo fmt --all`, commit, then remove `continue-on-error` |

## Implemented and believed working

**Repository and documentation**
- Monorepo layout as specified; root and module `AGENTS.md` files; README, CONTRIBUTING,
  CHANGELOG, `.env.example`, `.editorconfig`, `.gitignore`.
- Docs: SRS, architecture, database, API, security, decisions, roadmap, testing,
  deployment, this file, known issues, agent handoff.

**Frontend — website (`frontend/apps/website`)**
- Next.js 16 App Router, Tailwind 4, shared design system.
- Locale routing `/en`, `/hi`, `/bho` with a cookie-persisted switcher; per-locale
  metadata and `hreflang` alternates.
- Pages: home, about, divisions, machinery, services, contact, book, 404.
- Booking form with Zod validation, server-side field errors rendered, reference shown on
  success; machine links prefill the division and machine name.
- Server-side reads degrade to an honest empty state when the API is unreachable.
- Bhojpuri copy is a **draft** awaiting native review.

**Frontend — admin (`frontend/apps/admin`)**
- Login, dashboard with live counters, bookings list with status change, machinery list,
  users, audit log.
- Access token in memory, silent refresh on load, redirect to login when unauthenticated.
- Loading skeletons, empty states, error alerts, permission-aware controls.

**Backend (`backend/spring-api`)**
- Spring Boot 4.1.3, Java 21, Spring Security 7, JPA, Flyway, springdoc.
- Identity: BCrypt 12, HS256 access tokens, opaque rotating refresh tokens (SHA-256 at
  rest), login throttle, `login_audit`, audit log, one-time owner bootstrap.
- Public: site settings, published machines, booking creation with duplicate suppression
  and reference allocation.
- Admin: dashboard summary, bookings (+ legal status transitions), machines, users,
  audit logs, all permission-gated.
- Problem-detail errors with field-level `errors` for forms.

**Database**
- Five migrations: identity, CMS core, machinery, customers and bookings, reference data.
- Read models for machine utilisation and booking pipeline.
- 41 tables across the four migrated areas (see `DATABASE.md`).

**Rust**
- Seven engine crates with unit tests, one Axum service with `/health`, `/ready` and a
  utilisation endpoint.

**Infrastructure**
- Docker Compose (Postgres, API, analytics, pgAdmin profiles), API and analytics
  Dockerfiles, GitHub Actions CI, backup script, monitoring notes.

## Incomplete

| Area | State |
|---|---|
| CMS editing UI | Schema and read models exist; no create/update endpoints or screens |
| Media upload | `media_assets` table and DTO field exist; upload returns nothing yet |
| Machinery create/edit | Read-only today |
| Hero slides | Table exists; homepage copy is hard-coded in the i18n dictionaries |
| ERP (farming, warehouse, workshop, products, sales, employees) | Not started; table names reserved |
| Finance | Not started; Rust profit engine ready |
| AI assistant | Design only (`ai/`) |
| Notifications | Not started |

## Blocked

| Item | Blocker |
|---|---|
| Object storage upload | Needs R2/S3 credentials |
| AI assistant | Needs a provider key and a decision on which provider |
| Real contact details and rates | Needs the owner's actual values; must not be invented |
| Voice input | Needs a speech provider and browser support decision |

## Required credentials before launch

`JWT_SECRET`, `DATABASE_URL`/user/password, `BOOTSTRAP_ADMIN_*` (once), object storage
keys, and optionally `AI_PROVIDER` + `AI_API_KEY`.

## Definition of done for this platform

`SRS.md` §4 implemented, `TESTING.md` gaps closed, and the go-live checklist in
`DEPLOYMENT.md` ticked by the owner.
