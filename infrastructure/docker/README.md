# Docker

## Compose profiles

| Profile | Services | Use |
|---|---|---|
| (default) | `postgres` | the minimum to run the API |
| `tools` | `pgadmin` | browsing the database |
| `services` | `api`, `analytics` | a full local stack in containers |

```bash
docker compose up -d postgres
docker compose --profile tools up -d
docker compose --profile services up -d --build
docker compose config        # validate before committing
```

## Images

- `backend/spring-api/Dockerfile` — multi-stage Maven build, JRE 21 runtime, non-root user
  (uid 10001), `HEALTHCHECK` on `/actuator/health/liveness`.
- `rust/services/analytics-service/Dockerfile` — build context is `rust/`, static-ish
  release binary on `debian:bookworm-slim`, non-root, health on `/health`.

Both images must never contain `.env`, a token or a database password. Configuration comes
from the environment at run time.
