# Project status

Last updated: 2026-12-07. Written by the agent that built Phases 0–2.
This file is the authority on what works. If code and this file disagree, the code is
wrong until this file is updated deliberately.

## Verified in this session

| Check | Command | Result |
|---|---|---|
| Java tests | `cd backend/spring-api && mvn -B test` | **20 tests, 0 failures** |
| Java compile | `mvn -B -q compile` | **passes** (Spring Boot 4.1.3, JDK 21) |
| Website build | `npm run build --workspace=website` | **passes**, 23 routes, en/hi/bho prerendered |
| Admin build | `npm run build --workspace=admin` | **passes**, 7 routes |
| TypeScript | `npm run typecheck` | **passes**, strict, all 7 packages |
| Migration syntax | `python3 scripts/dev/check-migrations.py` | **5 files parse** |

## Not verified — read before trusting

| Item | Why | What to do |
|---|---|---|
| Migrations never executed | No PostgreSQL server was available in the build environment; only a client was installed. PGlite (WASM Postgres) could not allocate memory. | Run `mvn spring-boot:run` against a real database once. This is the first thing to do. |
| Rust never compiled | No Rust toolchain could be installed (`static.rust-lang.org` is blocked in the build sandbox). | `cd rust && cargo test --workspace` on a machine with Rust 1.83+. Expect small compile fixes. |
| The API has never started | It needs the database above. | After migrations, start it and check `/actuator/health`. |
| Booking journey end to end | Needs the API running. | Submit the form on `/en/book`, confirm the row appears in the admin. |
| Docker images | Docker is not available in the build environment. | `docker compose --profile services build` once. |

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
