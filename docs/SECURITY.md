# Security

## Threat model (small business, public website, one to five admin users)

| Threat | Control |
|---|---|
| Credential stuffing on `/auth/login` | BCrypt 12, per email+IP throttle (5 failures / 15 min), generic "email or password is incorrect", `login_audit` rows |
| Stolen refresh cookie | httpOnly, `SameSite=Lax`, path `/api/v1/auth`, rotation on every use, SHA-256 at rest, revoke-on-logout |
| XSS in the admin | React escaping, no `dangerouslySetInnerHTML`, tokens never in `localStorage`, CSP-ready headers |
| CSRF | No cookie-based authorisation; the refresh cookie is read only by rotate/revoke endpoints |
| Privilege escalation | Permissions checked server-side with `@PreAuthorize`; the UI only hides controls |
| Data leak through the public API | Public controllers query published/active records only; DTOs never expose entities |
| File upload abuse | Not implemented yet; the intended rule is MIME + size validation server-side, object storage, signed URLs |
| SQL injection | JPA parameter binding; the only raw SQL is in migrations and read-model views |
| Brute force on booking submission | Duplicate suppression; rate limiting must be added before public launch (see below) |
| Secret leakage | `.env` ignored, `.env.example` holds placeholders, no key in code or logs |

## Secrets

| Secret | Where | Rotation |
|---|---|---|
| `JWT_SECRET` | environment, base64, 32+ bytes | Rotate on suspicion; all sessions end (tokens fail signature) |
| `DATABASE_PASSWORD` | environment / managed DB | Quarterly |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | environment | Quarterly, scoped to one bucket |
| `AI_API_KEY` | environment | On provider change |

The API refuses to start with a `JWT_SECRET` shorter than 32 bytes. With no secret set it
generates an ephemeral key and logs a warning — acceptable in development, never in
production, because tokens die on restart and are not shared across instances.

## Authorisation model

Permissions are strings (`booking:update`, `cms:write`, `audit:read`, …) carried as JWT
authorities. Roles bundle them:

| Role | Permissions |
|---|---|
| OWNER | all 13 |
| MANAGER | user:read, booking:read, booking:update, machine:read, machine:write, cms:read, cms:write, report:read, ai:use |
| ACCOUNTANT | finance:read, finance:write, report:read, booking:read |
| OPERATOR | booking:read, machine:read |

## Audit

`audit_logs` is append-only from the application's point of view: no update or delete
path exists in the code. Sign-ins, booking status changes and (later) CMS publishes and
finance entries write a row. The actor is taken from the JWT, never from the request body.

## Headers

Set by both Next.js apps: `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
`X-Frame-Options` (admin: `DENY`), and `Cache-Control: no-store` on the admin.

## Before going public — required, not optional

1. Rate limiting on `/api/v1/public/bookings` and `/api/v1/auth/*` (Redis or a reverse
   proxy). The in-memory login throttle does not survive a restart or scale out.
2. HTTPS everywhere, `COOKIE_SECURE=true`, HSTS at the proxy.
3. A Content-Security-Policy tuned to the actual asset origins.
4. Backup restore drill (`DEPLOYMENT.md`).
5. Replace BCrypt with Argon2id if the deployment target allows the memory cost.
6. Dependency scanning in CI (the workflow has a placeholder step).

## Reporting

Security issues: contact the owner directly. Do not open a public issue.
