# Roadmap

Phases are ordered by dependency. A phase is done only when its tests pass and
`PROJECT_STATUS.md` says so.

| Phase | Scope | State |
|---|---|---|
| 0 | Repository, AGENTS.md system, documentation, contracts | **Done** |
| 1 | Foundation: Next.js website and admin, Spring Boot, Flyway schema, Rust workspace, Docker, health checks | **Done** |
| 2 | Identity: login, JWT, rotating refresh tokens, RBAC, audit log, bootstrap owner | **Done** (backend + admin UI) |
| 3 | CMS: page manager, homepage builder, hero slides, media library, machinery editor, translations, preview/publish | Schema done, API/UI pending |
| 4 | Public website completion: real content, gallery, SEO, Playwright, i18n review | Shell done, content pending |
| 5 | ERP: customers, bookings assignment, machinery maintenance, workshop job cards, farming, warehouse, inventory, products, sales, employees | Pending |
| 6 | Finance: accounts, transactions, expenses, invoices, payments, division reports, internal-transfer elimination | Pending (Rust engines ready) |
| 7 | Rust integration: expose profit, inventory, import, report and scheduling engines over HTTP | Engines done, one service exposed |
| 8 | AI assistant: provider abstraction, Ask AI workspace, business knowledge, tools with confirmation, voice | Pending (design only) |
| 9 | Hardening: rate limiting, CSP, backups drilled, monitoring, load test, accessibility audit | Pending |

## Next five tasks, in order

1. **Machinery editor** (Phase 3): create/update machines and rates from the admin, with
   horsepower and rate validation. The public catalogue already reads what this writes.
2. **Media upload** to object storage with signed URLs, replacing the `imageUrl: null` in
   the machine DTO.
3. **CMS page + hero slide editing**, so the homepage stops being hard-coded copy.
4. **Playwright** for the booking journey, wired into CI.
5. **Bhojpuri review** by a native speaker, then remove the draft warning.

## Deliberately not planned

Multi-tenant, public customer accounts, a mobile app, payments collection. Each would add
operational surface the business does not need yet.
