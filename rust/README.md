# rust

Cargo workspace: seven calculation engines and one read-only HTTP service.

```bash
cargo test --workspace                       # unit tests, no database
cargo clippy --workspace -- -D warnings
cargo run -p analytics-service               # needs DATABASE_URL
curl localhost:8090/health
```

| Crate | Responsibility |
|---|---|
| `business-engine` | `Division`, `Money` in paise, `DateRange`, domain errors |
| `profit-engine` | division P&L, overhead allocation, internal-transfer elimination |
| `analytics-engine` | machine and fleet utilisation |
| `inventory-engine` | lot balances from append-only movements |
| `import-engine` | CSV parsing and validated imports |
| `report-engine` | report models, Indian digit grouping, RFC 4180 CSV |
| `scheduling-engine` | booking conflict detection |

**Status:** written but never compiled in the environment that created it. Run
`cargo test --workspace` first. See `docs/PROJECT_STATUS.md`.
