# Agent handoff

You are picking this up cold. Read this, then `PROJECT_STATUS.md`, then the `AGENTS.md`
of the module you will touch.

## What the last agent did (2026-12-07)

Built Phases 0–2: repository, documentation, both Next.js apps, the Spring Boot API with
identity/machinery/bookings/dashboard, five Flyway migrations, the Rust workspace, Docker
and CI. Verified: 20 Java tests, both frontend builds, TypeScript, migration syntax.

Could not verify: anything needing PostgreSQL (migrations, API boot) and anything needing
Rust (compile, tests). Both are environmental, not code shortcuts — do not assume they
pass.

## Do this first

```bash
docker compose up -d postgres
cd backend/spring-api && mvn -B verify && mvn spring-boot:run
# watch Flyway run V1..V5, then check:
curl -s localhost:8080/actuator/health
curl -s localhost:8080/api/v1/public/site
```

Then, with Rust installed:

```bash
cd rust && cargo test --workspace
```

Fix whatever surfaces. Record every fix in `CHANGELOG.md` and `PROJECT_STATUS.md`.

## Environment notes that will save you an hour

- This project uses **npm workspaces**, not pnpm (see `DECISIONS.md` D-001).
- `NEXT_TELEMETRY_DISABLED=1` matters on a small container: the telemetry fetch triggers
  a WASM allocation that fails on 2 GB.
- `npm run build` needs roughly 900 MB of heap; set `NODE_OPTIONS=--max-old-space-size=900`
  on small machines.
- Maven needs a proxy configuration and, behind a TLS-inspecting proxy,
  `-Daether.connector.https.securityMode=insecure`. That is environment-only; never put it
  in the repository.

## The rules that are easy to break

1. **No invented business data.** Not in seeds, not in fixtures, not in a demo screenshot.
   Empty states are the correct answer.
2. **Flyway owns the schema.** Append a migration; never edit one that has run.
3. **Money never touches `double`.** `BigDecimal` in Java, integer paise in Rust.
4. **Every admin mutation writes an audit row.**
5. **A feature is done when its tests pass**, not when the screen looks right.

## Where to start next

`ROADMAP.md` lists the next five tasks. The first is the machinery editor: the schema, the
read endpoints and the public catalogue already exist, so it is the shortest path to a
usable platform.

## Reporting format when you finish

What you implemented · files changed · tests run and their result · what passed · what
failed · what is blocked · documentation updated · what the next agent should do.
