# Architecture

## 1. Shape

A modular monolith in Java, two Next.js applications, and small Rust engines that can be
deployed independently. No microservice theatre: one database, one writer.

```
┌──────────────────────┐   ┌──────────────────────┐
│  website (Next 16)   │   │  admin (Next 16)     │
│  RSC + 3 locales     │   │  client SPA + auth   │
└──────────┬───────────┘   └──────────┬───────────┘
           │ /api/v1/* rewrite        │ /api/v1/* rewrite
           └────────────┬─────────────┘
                        ▼
        ┌───────────────────────────────────┐
        │  Spring Boot 4.1 API (Java 21)    │
        │  identity · cms · machinery ·     │
        │  bookings · dashboard · audit     │
        └───────┬───────────────────┬───────┘
                │ JPA + Flyway      │ read-model views
                ▼                   ▼
        ┌───────────────┐   ┌────────────────────┐
        │  PostgreSQL   │◀──│ analytics-service  │
        │  (single DB)  │   │ (Rust, Axum, read) │
        └───────────────┘   └────────────────────┘
```

## 2. Why the Next.js rewrite instead of CORS

Both frontends rewrite `/api/v1/:path*` to the API. The browser therefore sees one
origin: cookies are same-origin, `SameSite=Lax` works, and no `Access-Control-*` header
is needed on the hot path. CORS remains configured on the API for tools and for direct
calls from other origins.

## 3. Authentication

- **Access token**: JWT HS256, 30 minutes, held in memory by the admin app only.
  Claims: `sub` (user id), `email`, `name`, `authorities` (role and permission codes).
- **Refresh token**: 32 random bytes, returned once, stored as SHA-256 in
  `refresh_tokens`, sent only as an httpOnly cookie scoped to `/api/v1/auth`.
  Rotated on every refresh; the previous row is revoked.
- **Authorisation**: `@PreAuthorize` on admin controllers with permission authorities.
  The frontend hides what a user cannot do, but the backend is the enforcement point.
- **CSRF**: disabled deliberately. Authorisation never rides on a cookie; the refresh
  cookie is only read by two endpoints that do nothing but rotate or revoke.

## 4. Module boundaries (Java)

| Package | Owns | Depends on |
|---|---|---|
| `common` | Page envelope, problem responses, phone and reference helpers | — |
| `config` | Properties, security filter chain, OpenAPI | `identity` (JWT decoder bean) |
| `identity` | Users, roles, permissions, tokens, login throttle, bootstrap | `audit` |
| `audit` | Append-only audit trail | — |
| `cms` | Pages, media, settings entities | — |
| `site` | Public settings endpoint | `cms` |
| `machinery` | Machines, rates, public and admin reads | `common` |
| `bookings` | Customers, bookings, status machine, history | `audit`, `common` |
| `dashboard` | Live counters | `bookings`, `machinery`, `cms` |

Rules: a module may call another module's service, never its repository, except
`dashboard`, which is a read-only aggregator and is allowed to count directly.

## 5. Rust engines

Pure libraries with no IO, so they are testable without a database:

| Crate | Responsibility |
|---|---|
| `business-engine` | Division enum, `Money` in paise, date ranges, domain errors |
| `profit-engine` | Division P&L, overhead allocation, internal-transfer elimination |
| `analytics-engine` | Machine and fleet utilisation |
| `inventory-engine` | Lot balances from append-only movements |
| `import-engine` | CSV parsing and validated imports |
| `report-engine` | Report models, Indian digit grouping, RFC 4180 CSV |
| `scheduling-engine` | Booking conflict detection, next free start |

`services/analytics-service` is the only HTTP surface: Axum, `/health`, `/ready` and
`/api/v1/analytics/machines`, reading `v_machine_utilisation_month`. It never writes.

## 6. Data flow for a booking

1. Visitor submits the form on `/book` (client-side Zod validation).
2. `POST /api/v1/public/bookings` validates again server-side, normalises the phone,
   finds or creates the customer, rejects a duplicate inside the configured window,
   allocates a reference (`KG-YYMMDD-XXXX`), inserts the booking and the first history
   row in one transaction.
3. Admin sees it on the dashboard, changes status through `PATCH .../status`. The
   service rejects illegal transitions, writes history and an audit row.
4. `v_machine_utilisation_month` and the dashboard counters pick the change up on the
   next read. Nothing is cached between them.

## 7. Decisions that shape everything

See `DECISIONS.md`. The four that matter most: schema owned by Flyway with Hibernate
`ddl-auto: none`; integer paise in Rust; read-only Rust services; no invented data.
