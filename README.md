# KUSHWAHA GROUP — Business Management Platform

**Building Rural Progress.** Agriculture • Machinery • Engineering
Dinara, Rohtas, Bihar, India.

A production-oriented monorepo for a family-owned agriculture, machinery rental,
engineering, agro-trading and rural-infrastructure business: public website, CMS-driven
content, admin ERP, and an AI assistant.

> Status: Phase 0 (foundation) and Phase 1 (working skeleton) are built. The platform is
> **not** feature-complete. See [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md) for the
> honest, current list of what works and what does not.

---

## What is in here

| Path | What it is |
|---|---|
| `frontend/apps/website` | Public site — Next.js 16, English / Hindi / Bhojpuri |
| `frontend/apps/admin` | Admin dashboard — auth, bookings, machinery, users, audit |
| `frontend/packages/*` | Shared UI, types, API client, i18n, config |
| `backend/spring-api` | Spring Boot 4 API — owns schema, business rules, security |
| `rust/` | Cargo workspace: profit, analytics, inventory, import, report, scheduling engines |
| `database/` | Migration index, seeds, SQL read models, ER documentation |
| `ai/` | AI provider abstraction, prompts, tool contracts, evaluations |
| `infrastructure/` | Docker, deployment, CI, monitoring, backup |
| `docs/` | SRS, architecture, database, API, security, deployment, decisions |

## Quick start

```bash
# 1. Infrastructure
cp .env.example .env            # then edit JWT_SECRET at minimum
docker compose up -d postgres

# 2. API  (Flyway migrates on start)
cd backend/spring-api && mvn spring-boot:run     # :8080

# 3. Frontend
pnpm install
pnpm --filter website dev        # :3000
pnpm --filter admin dev          # :3001

# 4. First administrator
#    Set BOOTSTRAP_ADMIN_EMAIL / BOOTSTRAP_ADMIN_PASSWORD in .env before first API start.
#    The API creates that single account once, then ignores the variables.
```

Both frontends proxy `/api/v1/*` to the API through a Next.js rewrite, so cookies stay
same-origin and no CORS configuration is needed in the browser path.

## Documentation

- [`docs/SRS.md`](docs/SRS.md) — requirements
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design
- [`docs/DATABASE.md`](docs/DATABASE.md) — schema and relationships
- [`docs/API.md`](docs/API.md) — endpoints and error format
- [`docs/SECURITY.md`](docs/SECURITY.md) — threat model and controls
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — environments, CI, backups
- [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md) — what actually works
- [`AGENTS.md`](AGENTS.md) — instructions for AI agents working here

## Ground rules

- No invented business data. Rates, horsepower, acreage, customers and revenue are
  entered by an administrator; the database ships empty.
- Unknown values stay empty and editable, never guessed.
- A feature counts as done only when its tests pass.

## Licence

Proprietary. © KUSHWAHA GROUP. All rights reserved.
