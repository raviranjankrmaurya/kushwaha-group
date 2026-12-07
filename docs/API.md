# API

Base path `/api/v1`. JSON in, JSON out. OpenAPI at `/v3/api-docs`, Swagger UI at
`/swagger-ui.html`.

## Conventions

- **Auth**: `Authorization: Bearer <access token>` on everything except the public and
  auth endpoints. The refresh token is an httpOnly cookie, never a JSON field.
- **Pagination**: every list endpoint accepts `page` (0-based), `size`, `sort=field,dir`
  and returns `{ "items": [], "page": 0, "size": 20, "total": 0, "totalPages": 0 }`.
- **Errors**: RFC 9457 `application/problem+json`:
  ```json
  {
    "type": "https://api.kushwahagroup.in/errors/validation",
    "title": "Validation failed",
    "status": 400,
    "detail": "One or more fields are invalid.",
    "instance": "/api/v1/public/bookings",
    "errors": { "phone": "Enter a valid 10-digit Indian mobile number" }
  }
  ```
  `errors` appears only for field-level failures and is what the forms render.

## Implemented endpoints

### Auth (`/api/v1/auth`) — public

| Method | Path | Notes |
|---|---|---|
| POST | `/login` | `{email, password}` → access token + user; sets `kg_refresh` cookie. 429 after 5 failures in 15 minutes for the same email+IP |
| POST | `/refresh` | Rotates the cookie, returns a new access token |
| POST | `/logout` | Revokes the presented refresh token, clears the cookie, 204 |
| GET | `/me` | Current user with roles and permissions |

### Public content

| Method | Path | Notes |
|---|---|---|
| GET | `/api/v1/public/site` | Brand, tagline, descriptor, location, contact fields (null until entered) |
| GET | `/api/v1/public/machines` | Published machines, paged |
| GET | `/api/v1/public/machines/{id}` | One published machine, 404 when inactive |
| POST | `/api/v1/public/bookings` | Creates an enquiry, 201 with the reference |

### Admin (bearer token + permission)

| Method | Path | Permission |
|---|---|---|
| GET | `/api/v1/admin/dashboard/summary` | `booking:read` or `report:read` |
| GET | `/api/v1/admin/bookings?status=` | `booking:read` |
| GET | `/api/v1/admin/bookings/{id}` | `booking:read` |
| PATCH | `/api/v1/admin/bookings/{id}/status` | `booking:update` |
| GET | `/api/v1/admin/machines` | `machine:read` |
| GET | `/api/v1/admin/users` | `user:read` |
| GET | `/api/v1/admin/audit-logs` | `audit:read` |

### Health

`/actuator/health`, `/actuator/health/liveness`, `/actuator/health/readiness`,
`/actuator/info`, `/actuator/metrics` (metrics require authentication).

## Status codes

| Code | Meaning here |
|---|---|
| 200 / 201 / 204 | Success, created, no content |
| 400 | Validation failed — read `errors` |
| 401 | Missing, expired or revoked token |
| 403 | Authenticated but the permission is missing |
| 404 | Unknown id, or an unpublished record |
| 409 | Duplicate enquiry, illegal status transition, constraint clash |
| 429 | Login throttle |
| 503 | Reference allocation failed, or a feature whose provider is not configured |

## Booking status transitions

```
PENDING    → CONFIRMED | REJECTED | CANCELLED
CONFIRMED  → ASSIGNED | IN_PROGRESS | CANCELLED
ASSIGNED   → IN_PROGRESS | CANCELLED
IN_PROGRESS→ COMPLETED | CANCELLED
COMPLETED, REJECTED, CANCELLED → (terminal)
```
Anything else is a `409 invalid-transition`. Every accepted change writes
`booking_status_history` and `audit_logs`.

## Planned groups (not implemented)

`/customers`, `/machine-rates`, `/machine-maintenance`, `/workshop/jobs`, `/farms`,
`/land-leases`, `/crop-cycles`, `/harvest`, `/warehouses`, `/stock-lots`,
`/stock-movements`, `/products`, `/orders`, `/invoices`, `/payments`, `/transactions`,
`/expenses`, `/employees`, `/reports`, `/cms/pages`, `/cms/sections`, `/cms/hero-slides`,
`/cms/media`, `/cms/navigation`, `/cms/services`, `/cms/gallery`, `/cms/settings`,
`/ai/conversations`, `/ai/chat`, `/ai/voice`, `/ai/tools`, `/notifications`.
