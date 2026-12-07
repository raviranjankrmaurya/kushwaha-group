# AGENTS.md — KUSHWAHA GROUP Platform (root)

Operational instructions for AI coding agents working in this repository.
Read this file completely before touching any code. Then read the `AGENTS.md` of the
module you are about to change.

---

## 1. Project overview

KUSHWAHA GROUP is a family-owned agriculture, machinery, engineering, trading and
rural-infrastructure business based in Dinara, Rohtas, Bihar, India. Tagline:
*Building Rural Progress.*

This repository is the single source of truth for its business platform:

| Surface | Path | Purpose |
|---|---|---|
| Public website | `frontend/apps/website` | Marketing site, divisions, machinery catalogue, enquiry/booking forms |
| Admin dashboard | `frontend/apps/admin` | CMS, ERP, bookings, finance, AI workspace |
| Primary API | `backend/spring-api` | Spring Boot modular monolith, owns schema + business rules |
| Calculation services | `rust/` | Independently deployable Rust engines (profit, analytics, inventory, import, reports, scheduling) |
| Database | `database/` + `backend/spring-api/src/main/resources/db/migration` | PostgreSQL, Flyway-owned |
| AI system | `ai/` | Provider abstraction, prompts, tool contracts, evaluations |
| Docs | `docs/` | SRS, architecture, API, DB, security, deployment, status |

**Business rule that overrides everything else:** no invented business data. Machine
horsepower, brands, models, rental rates, acreage, customer records, employee names,
phone numbers and revenue are *unknown* until an administrator enters them. Seed data
in this repository contains reference data only (roles, permissions, units, statuses).

## 2. Technology stack (pinned — do not float versions)

- Node 20 LTS, pnpm 9 workspaces
- Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind CSS 4, shadcn-style components
- Zod 4, React Hook Form 7, TanStack Query 5
- Java 21, Spring Boot 4.1.x, Spring Security 7, Spring Data JPA, Flyway, Maven, springdoc OpenAPI
- PostgreSQL 16 (15+ supported), PostGIS only if a geospatial requirement appears
- Rust stable, Cargo workspace, Axum 0.8, Tokio, SQLx (read models only), Serde, thiserror, tracing
- Object storage: Cloudflare R2 or any S3-compatible bucket (never images in PostgreSQL)
- Redis: optional, never required for correctness

## 3. Repository map

```
frontend/apps/website      public site (Next.js, i18n en/hi/bho)
frontend/apps/admin        admin SPA (Next.js, auth via API)
frontend/packages/ui       design system primitives
frontend/packages/types    shared TypeScript contracts (mirrors API DTOs)
frontend/packages/api-client typed fetch client, no React dependency
frontend/packages/i18n     dictionaries + locale helpers
frontend/packages/config   shared tsconfig / eslint / tailwind bases
backend/spring-api         Spring Boot app: config, common, security, identity, cms, machinery, bookings
rust/crates/*              domain engines (pure, unit tested)
rust/services/analytics-service  HTTP service exposing analytics reads
database/                  migrations index, seeds, SQL views, ER documentation
ai/                        prompts, tool schemas, provider interface notes, evaluations
infrastructure/            docker, deployment, CI, monitoring, backup
docs/                      all long-form documentation
```

## 4. Architecture in one page

Browser → (Next.js rewrite `/api/v1/*` → API) → Spring Boot monolith → PostgreSQL.
The rewrite keeps the admin session cookie same-origin, so no CORS in the browser path.

- The Java backend owns the schema. Flyway migrates; Hibernate runs with
  `ddl-auto: validate`. Never let JPA mutate a schema.
- Rust services read through SQL views or documented read models. They never write
  business tables. Cross-service contracts are versioned JSON.
- Auth: JWT access token (30 min, `Authorization: Bearer`) + rotating opaque refresh
  token in an httpOnly `kg_refresh` cookie. Passwords hashed with BCrypt (strength 12);
  Argon2id is the documented upgrade path.
- Authorisation is enforced in the backend only. Frontend checks are UX, not security.

## 5. Development commands

```bash
# one-time
pnpm install                       # workspace deps
cp .env.example .env               # fill in local values

# frontend
pnpm --filter website dev          # http://localhost:3000
pnpm --filter admin dev            # http://localhost:3001
pnpm -r build                      # build all packages/apps
pnpm -r typecheck                  # tsc --noEmit everywhere
pnpm --filter @kushwaha/ui lint

# backend
cd backend/spring-api
mvn -B verify                      # compile + unit tests
mvn spring-boot:run                # needs PostgreSQL (see §6)
mvn -B test -Dtest=BookingReferenceTest

# rust
cd rust
cargo test --workspace
cargo run -p analytics-service     # needs DATABASE_URL

# database
psql "$DATABASE_URL" -f database/views/001_read_models.sql
```

## 6. Environment setup

`.env.example` is the authoritative list. Required for a working stack:

| Variable | Used by | Notes |
|---|---|---|
| `DATABASE_URL` | API, Rust | `jdbc:postgresql://localhost:5432/kushwaha` for Java |
| `DATABASE_USER` / `DATABASE_PASSWORD` | API, Rust | local dev values in docker-compose |
| `JWT_SECRET` | API | 32+ bytes, base64. Generate: `openssl rand -base64 48` |
| `JWT_ACCESS_TTL` | API | ISO-8601 duration, default `PT30M` |
| `REFRESH_TTL` | API | default `P30D` |
| `NEXT_PUBLIC_API_BASE` | frontend | leave empty to use the same-origin rewrite |
| `INTERNAL_API_URL` | frontend server | `http://localhost:8080` |
| `S3_*` | API | object storage; API starts without them but uploads return 503 |
| `AI_PROVIDER` / `AI_API_KEY` | API | `none` by default; AI features stay disabled |

The API starts without object storage and without an AI provider. Those features must
fail loudly (503 / feature-flag off), never silently pretend to work.

## 7. Database setup

```bash
docker compose up -d postgres          # or point DATABASE_URL at any PostgreSQL 15+
cd backend/spring-api && mvn flyway:info spring-boot:run   # Flyway runs at startup
```

Migrations live in `backend/spring-api/src/main/resources/db/migration` and are
**append-only**. To change a shipped migration, add a new one. `database/migrations`
holds the human-readable index and ER notes, not the executable files.

## 8. Testing commands

- Backend: `mvn -B verify` (unit + slice tests, no database needed).
  Integration tests that need PostgreSQL are tagged `@Tag("integration")` and are
  excluded by default — run with `mvn verify -Pintegration`.
- Frontend: `pnpm -r typecheck`, `pnpm -r build`. Playwright comes with Phase 4.
- Rust: `cargo test --workspace`.
- Migration check: `mvn flyway:validate` against a real database.

## 9. Coding conventions

- TypeScript strict mode; no `any` without a comment explaining why.
- Java: DTOs at the boundary, entities never serialised. Constructor injection only.
  `record` for DTOs. Structured errors via `ProblemDetail`.
- Money: `BigDecimal`, scale 2, never `double`. Currency INR unless stated.
- Dates: `Instant`/`LocalDate`; timestamps stored as `timestamptz`.
- Names: DB snake_case, Java camelCase, API JSON camelCase, TS camelCase.
- Every list endpoint paginates (`page`, `size`, `sort`) and returns
  `{ items, page, size, total, totalPages }`.
- No `TODO` for mandatory functionality: implement it, or record it in
  `docs/PROJECT_STATUS.md` as pending/blocked.
- No dead buttons. If a control has no backend, do not render it.

## 10. Security rules

1. Never commit secrets. `.env` is git-ignored; `.env.example` holds placeholders.
2. Never log tokens, passwords, cookies or full request bodies of auth endpoints.
3. Public endpoints return published content only; drafts are admin-only.
4. Every admin mutation writes an `audit_logs` row.
5. Validate and normalise phone numbers server-side (Indian 10-digit, optional +91).
6. Rate-limit auth and public form endpoints before going to production.
7. File uploads: validate MIME + size server-side, store in object storage, serve via
   signed URLs. Never trust the client-supplied content type.

## 11. Shared contracts

- `frontend/packages/types` mirrors the backend DTOs one-to-one. When an API shape
  changes, change it in the backend, then `types`, then `api-client` in the same commit.
- OpenAPI is generated at `/v3/api-docs` and `/swagger-ui/index.html`.
- Rust services consume versioned read models documented in `docs/RUST_SERVICES.md`.

## 12. Current implementation status (2026-12-07)

Phase 0 (repository, documentation, contracts) and Phase 1 (foundation) are complete
and built. Phase 2 (identity: login, JWT, refresh rotation, RBAC, audit log) is
implemented in the backend and wired into the admin app.

Working today: repo structure, docs, Next.js website + admin shells, Spring Boot API
with identity/machinery/bookings slices, Flyway schema for identity, CMS core,
machinery and bookings, Rust workspace with tested engines, Docker Compose, CI.

Not implemented yet: full CMS editing UI, ERP modules, finance, Rust HTTP service
persistence, AI assistant, media upload to object storage.

**Authoritative, always-current list: `docs/PROJECT_STATUS.md`.** Update it in the
same commit as any status change. Do not describe unbuilt features as built.

## 13. Module documentation index

| Module | File |
|---|---|
| frontend | `frontend/AGENTS.md`, `frontend/apps/website/AGENTS.md`, `frontend/apps/admin/AGENTS.md` |
| backend | `backend/AGENTS.md`, `backend/spring-api/AGENTS.md` |
| rust | `rust/AGENTS.md` |
| database | `database/AGENTS.md` |
| ai | `ai/AGENTS.md` |
| infrastructure | `infrastructure/AGENTS.md` |
| docs | `docs/AGENTS.md` |
| scripts | `scripts/AGENTS.md` |

## 14. Rules for editing documentation

- Docs are part of the deliverable, not an afterthought. A code change that alters
  behaviour, setup, schema or API updates the matching doc in the same commit.
- Never document a feature as working before its tests pass.
- `docs/DECISIONS.md` gets one entry per irreversible or surprising choice, with the
  date, the choice, the alternatives and the consequence.
- Keep `CHANGELOG.md` in Keep-a-Changelog form.

## 15. Multi-agent coordination

1. Read root `AGENTS.md`, then the module `AGENTS.md`.
2. Inspect the existing implementation before writing anything.
3. Implement only the assigned task; do not refactor unrelated modules.
4. Run the relevant build/tests.
5. Update module `AGENTS.md` + `docs/PROJECT_STATUS.md`.
6. Commit with `type(scope): summary` and list what you verified in the body.

Conflict rules: one agent per module at a time. If two agents must touch the same file,
the second rebases on the first. Schema changes are serialised — only one migration may
be added per PR, and the author updates `docs/DATABASE.md`.
