# frontend/apps/admin/AGENTS.md

## Purpose
The internal control panel: sign in, see live numbers, work bookings, read machinery,
users and the audit trail.

## Responsibilities
- Authenticate against the API and keep the session alive silently.
- Show real data only; empty states where there is none.
- Hide controls the role cannot use (the API still enforces).

## Structure
```
src/app/layout.tsx            providers (Query, Auth)
src/app/login/page.tsx        email + password
src/app/(dashboard)/layout    sidebar, guard, sign out
src/app/(dashboard)/page.tsx  counters + recent bookings
src/app/(dashboard)/bookings  list, status filter, status change
src/app/(dashboard)/machinery read-only table
src/app/(dashboard)/users     accounts and roles
src/app/(dashboard)/audit     audit trail
src/lib/auth.tsx              AuthProvider, useAuth, describeError
src/lib/query-provider.tsx    TanStack Query client
```

## Technology
Next.js 16 (client components), React 19, TanStack Query 5, Zod 4, `@kushwaha/ui`.

## Important files
`src/lib/auth.tsx` — access token in a ref, `/auth/refresh` on mount, `can(permission)`.

## Interfaces
`/api/v1/auth/*`, `/api/v1/admin/*` (see `docs/API.md`).

## Database tables
None directly.

## Dependencies
The API, `@kushwaha/api-client`, `@kushwaha/ui`, `@kushwaha/types`.

## Environment variables
`INTERNAL_API_URL`.

## Run / test
`npm run dev --workspace=admin` · `npm run build --workspace=admin`.

## Status
Builds; 7 routes. Login, dashboard, bookings (with transitions), machinery, users, audit.

## Known issues
English only. No create/edit forms yet. A slow refresh briefly shows the login form.

## Pending
CMS screens, machinery editor, media library, ERP modules, finance, AI workspace.

## Next recommended task
Machinery editor with rate validation.

## Decisions
Access token in memory, refresh in an httpOnly cookie (D-003). Client guard is UX only.
