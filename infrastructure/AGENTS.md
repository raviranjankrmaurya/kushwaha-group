# infrastructure/AGENTS.md

## Purpose
Everything needed to run, ship, observe and back up the platform.

## Responsibilities
Container definitions, deployment notes, CI, monitoring and backups.

## Structure
`docker/`, `deployment/`, `github-actions/`, `monitoring/`, `backup/`.
The live CI workflow is `.github/workflows/ci.yml`; `github-actions/` holds the notes.

## Technology
Docker, Docker Compose, GitHub Actions, Vercel (or any Node host), managed PostgreSQL,
S3-compatible object storage.

## Important files
`../docker-compose.yml`, `../backend/spring-api/Dockerfile`,
`../rust/services/analytics-service/Dockerfile`, `backup/pg-backup.sh`,
`../.github/workflows/ci.yml`.

## Interfaces
Ports: API 8080, analytics 8090, website 3000, admin 3001, PostgreSQL 5432, pgAdmin 5050.

## Database tables
None.

## Dependencies
The application images and a PostgreSQL instance.

## Environment variables
See `.env.example`. Production requires `JWT_SECRET`, `COOKIE_SECURE=true` and real
`CORS_ALLOWED_ORIGINS`.

## Run
`docker compose up -d postgres` · `docker compose --profile services up -d`.

## Test
`docker compose config` validates the file. Images were **not built** in the environment
that wrote them (no Docker there).

## Status
Compose file, two Dockerfiles, CI workflow and a backup script written.

## Known issues
No image build has been verified. No Terraform or IaC: the target host is not chosen yet.

## Pending
Deployment pipeline for the API host, log shipping, alert rules, restore drill.

## Next recommended task
Build both images locally, then run the CI workflow once on GitHub to prove it.

## Decisions
One compose file with profiles instead of several files. No Redis. Health checks on every
service that has one.
