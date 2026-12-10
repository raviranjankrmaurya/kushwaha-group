# Deployment

> Deploying to Render + Vercel? Follow `docs/DEPLOY_RENDER_VERCEL.md` instead — it has the
> exact environment variables for both hosts.

## Environments

| Environment | Database | API | Frontends |
|---|---|---|---|
| Local | Docker Compose PostgreSQL 16 | `mvn spring-boot:run` on :8080 | `next dev` :3000 and :3001 |
| Staging | Managed PostgreSQL | Container | Vercel preview |
| Production | Managed PostgreSQL with PITR | Container on a managed host | Vercel (or any Node host) |

## Local, from nothing

```bash
cp .env.example .env
openssl rand -base64 48          # paste into JWT_SECRET
# fill BOOTSTRAP_ADMIN_EMAIL / BOOTSTRAP_ADMIN_PASSWORD / BOOTSTRAP_ADMIN_NAME
docker compose up -d postgres
npm install
cd backend/spring-api && mvn spring-boot:run      # Flyway migrates
cd ../.. && npm run build && npm run dev
```

Apply the read models once, after the first API start:

```bash
psql "$DATABASE_URL_RUST" -f database/views/001_read_models.sql
```

## API container

`backend/spring-api/Dockerfile` builds a layered JAR on JDK 21 and runs it as a
non-root user. Required environment:

```
SPRING_PROFILES_ACTIVE=docker
DATABASE_URL=jdbc:postgresql://<host>:5432/<db>
DATABASE_USER=...
DATABASE_PASSWORD=...
JWT_SECRET=<base64, 32+ bytes>
COOKIE_SECURE=true
CORS_ALLOWED_ORIGINS=https://kushwahagroup.in,https://admin.kushwahagroup.in
```

Health probes: `GET /actuator/health/liveness` and `/readiness`.

## Frontends

Both are standard Next.js apps. Build with `npm run build --workspace=website` and
`--workspace=admin`; start with `next start`.

| Variable | Scope | Meaning |
|---|---|---|
| `INTERNAL_API_URL` | server | API origin used by the rewrite (e.g. `https://api.kushwahagroup.in`) |
| `NEXT_PUBLIC_API_BASE` | browser | leave empty to use the same-origin rewrite |
| `NEXT_PUBLIC_SITE_URL` | browser | canonical site URL for metadata |

If the frontends and the API live on different hostnames, keep the rewrite: the browser
only ever talks to its own origin, and the server-to-server hop carries the cookie.

## Analytics service

```bash
docker compose --profile services up -d analytics
curl localhost:8090/health
```

It needs `DATABASE_URL` in `postgres://` form and the read models applied.

## CI

`.github/workflows/ci.yml` runs on every push and pull request:

1. Backend — `mvn -B verify` (JDK 21, Maven cache).
2. Frontend — `npm ci`, `npm run typecheck`, `npm run build`.
3. Rust — `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test --workspace`.
4. Migrations — `flyway:validate` against a throwaway PostgreSQL service.

A red pipeline blocks merge.

## Backups

- Managed PostgreSQL daily snapshot plus continuous WAL archiving (point-in-time).
- `infrastructure/backup/pg-backup.sh` for a self-managed database: nightly `pg_dump`
  to object storage, 30-day retention.
- **Restore drill quarterly.** An untested backup is a hope, not a backup. The drill:
  restore into a scratch database, run `mvn flyway:validate`, start the API, open the
  admin dashboard and confirm the booking count matches production.

## Monitoring

- API: `/actuator/metrics`, health probes wired to the host's checks.
- Analytics service: `/ready` checks the database.
- Logs: structured JSON in production (`infrastructure/monitoring/README.md`).
- Alerts worth having: API 5xx rate, readiness failing twice in a row, disk above 80%,
  daily backup missing.

## Go-live checklist

- [ ] `JWT_SECRET` set, 32+ bytes, not the example value
- [ ] `COOKIE_SECURE=true`, HTTPS only
- [ ] `CORS_ALLOWED_ORIGINS` lists only real origins
- [ ] Bootstrap admin created, then `BOOTSTRAP_ADMIN_PASSWORD` removed from the environment
- [ ] Rate limiting active on auth and booking endpoints
- [ ] Migrations applied, `flyway:validate` clean
- [ ] Read models applied
- [ ] Backup scheduled **and** one restore verified
- [ ] Bhojpuri copy reviewed by a native speaker
- [ ] Contact number, address and rates entered by the owner in the admin
