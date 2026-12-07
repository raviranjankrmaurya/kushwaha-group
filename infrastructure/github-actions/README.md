# CI notes

The workflow lives at `.github/workflows/ci.yml` (GitHub only reads that path).

## Jobs

| Job | What it proves |
|---|---|
| `backend` | the API compiles and its unit tests pass on JDK 21 |
| `frontend` | both apps typecheck and build on Node 20 |
| `rust` | fmt, clippy with `-D warnings`, and the workspace tests |
| `migrations` | Flyway validates the migrations against a throwaway PostgreSQL 16 |

## Conventions

- Cache Maven (`~/.m2`), npm (`~/.npm`) and Cargo (`~/.cargo`, `target`).
- Pin action major versions; never use `@master`.
- A red pipeline blocks merge. Do not add `continue-on-error` to make it green.
- Add a dependency-audit step (`npm audit --omit=dev`, `mvn dependency-check`) before the
  first production release.
