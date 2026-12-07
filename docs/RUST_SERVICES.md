# Rust services

## Why Rust here at all

Profit allocation, stock movement arithmetic and reporting are pure calculations with
sharp correctness requirements (paise, ties that must tie out). They are isolated as
libraries so they can be unit-tested without a database, and so a heavy calculation cannot
slow the request path of the API.

## Workspace

```
rust/
  Cargo.toml                 workspace, shared dependency versions
  rust-toolchain.toml        stable, rustfmt + clippy
  crates/business-engine     Division, Money (paise), DateRange, domain errors
  crates/profit-engine       division P&L, overhead allocation, internal elimination
  crates/analytics-engine    machine and fleet utilisation
  crates/inventory-engine    lot balances from append-only movements
  crates/import-engine       CSV parsing, validated machinery import
  crates/report-engine       report models, Indian grouping, RFC 4180 CSV
  crates/scheduling-engine   booking conflict detection, next free start
  services/analytics-service Axum HTTP surface (read-only)
  tests/                     workspace-level integration tests
```

## Contracts

- **Money**: `Money::from_paise(i64)` at every boundary. Nothing else divides.
- **Percentages**: basis points (500 = 5%), rounded half-up.
- **Quantities**: grams in the inventory engine; a quintal is 100 000 g, exactly.
- **Database access**: `sqlx` against views only. No `INSERT`, `UPDATE` or `DELETE` in
  Rust. If a calculation must persist, the Java API persists it.
- **Errors**: `thiserror` enums with actionable messages; no `unwrap` on user input.

## Running

```bash
cd rust
cargo test --workspace                 # unit tests, no database
cargo clippy --workspace -- -D warnings
cargo run -p analytics-service         # needs DATABASE_URL
curl localhost:8090/health
curl localhost:8090/api/v1/analytics/machines
```

## Status

The crates and their tests are written. They have **not been compiled** in the environment
that produced them (no toolchain available). Compile and test before trusting them; see
`PROJECT_STATUS.md`.

## Adding a service

Only add an HTTP service when a calculation is heavy enough to justify its own deployment
and its own failure mode. Otherwise put the logic in a crate and call it from Java through
a documented endpoint.
