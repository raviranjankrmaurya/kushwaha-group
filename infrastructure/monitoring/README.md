# Monitoring

## Signals that matter for this business

1. **The API is up** — a booking form that silently fails loses a customer.
2. **Bookings are arriving** — zero bookings for three days in harvest season is a signal,
   not a quiet week.
3. **Database disk and connections** — the most common cause of a small deployment falling
   over.
4. **Backup completed** — checked daily, restored quarterly.

## Endpoints

| Service | Check |
|---|---|
| API | `/actuator/health/liveness`, `/actuator/health/readiness`, `/actuator/metrics` |
| Analytics | `/health`, `/ready` |
| Website | `GET /en` returns 200 and contains the brand name |
| Admin | `GET /login` returns 200 |

## Logging

- Structured JSON in production (`logging.structured.format.console=ecs` or a logback JSON
  encoder), plain text locally.
- Never log tokens, passwords, cookies or full request bodies of auth endpoints.
- Log booking references, not customer phone numbers, at INFO level.

## Suggested alerts

| Alert | Threshold |
|---|---|
| API 5xx rate | above 1% for 5 minutes |
| Readiness failing | two consecutive checks |
| Booking submissions | none in 72 hours during season |
| Database disk | above 80% |
| Backup missing | no object in the bucket for 26 hours |

Prometheus/Grafana is optional. The actuator endpoints plus the host's own checks are
enough for a single-instance deployment.
