# rust/AGENTS.md

## Purpose
Pure calculation engines plus one read-only HTTP service.

## Responsibilities
Profit allocation, utilisation, stock arithmetic, CSV import, report rendering, booking
conflict detection. No writes to business tables.

## Structure
`crates/{business,profit,analytics,inventory,import,report,scheduling}-engine`,
`services/analytics-service`, `tests/`.

## Technology
Stable Rust (1.83+), Cargo workspace, Axum 0.8, Tokio, SQLx 0.8, Serde, thiserror, tracing.

## Important files
`Cargo.toml` (workspace dependency pins), `crates/business-engine/src/lib.rs` (Money,
Division), `services/analytics-service/src/main.rs` (routes).

## Interfaces
HTTP: `/health`, `/ready`, `/api/v1/analytics/machines`. Library API: see each crate's docs.

## Database tables
Reads `v_machine_utilisation_month` only, through SQLx.

## Dependencies
PostgreSQL for the service; the crates need nothing but Rust.

## Environment variables
`DATABASE_URL` (postgres:// form), `ANALYTICS_PORT`, `RUST_LOG`.

## Run / test
`cargo test --workspace` · `cargo run -p analytics-service`.

## Status
Written, **not compiled** in the environment that created it (no toolchain available).

## Known issues
Compilation unverified; expect small fixes.

## Pending
Wire profit, inventory, import, report and scheduling engines to endpoints.

## Next recommended task
`cargo test --workspace`, fix what the compiler says, then expose profit reports.

## Decisions
Money in integer paise. Percentages in basis points. Read-only services.
