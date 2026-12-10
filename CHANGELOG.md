# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning: SemVer.

## [Unreleased]

### Added
- Monorepo structure for frontend, backend, Rust, database, AI, infrastructure, docs.
- Root and module `AGENTS.md` files describing the real state of each module.
- Phase 0 documentation: SRS, architecture, database, API, security, deployment,
  testing, decisions, roadmap, project status.
- Next.js 16 website with locale routing (en/hi/bho) and division, machinery,
  contact and booking pages.
- Next.js 16 admin app: login, dashboard shell, bookings, machinery, users, audit log.
- Spring Boot 4 API: identity (JWT + rotating refresh tokens), RBAC, audit log,
  machinery, public bookings, dashboard summary, OpenAPI.
- Flyway schema for identity, CMS core, machinery, customers and bookings.
- Rust workspace: business, profit, analytics, inventory, import, report and
  scheduling engines with unit tests.
- Docker Compose development stack, GitHub Actions CI, backup and monitoring notes.

### Fixed
- Analytics service did not compile (`Datelike` not imported).
- Machinery import accepted rows under a mismatched header instead of refusing the file.
- Inventory valued a lot per kilogram instead of per tonne (1000× overstatement).
- Two report tests asserted output the renderer correctly never produces.
- Unused struct broke the build under `-D warnings`.
- Managed-host database URLs (`postgres://…`) are now accepted and gain `sslmode=require`.

### Known gaps
- Full CMS editing UI, ERP modules (farming, warehouse, workshop, finance) and the
  AI assistant are not implemented. See `docs/PROJECT_STATUS.md`.
