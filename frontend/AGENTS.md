# frontend/AGENTS.md

## 1. Purpose
Two Next.js applications and five shared packages. The website is public and localised;
the admin is authenticated and internal.

## 2. Responsibilities
- Render published content from the API; never hold business data in the repo.
- Keep the design system in one place (`packages/ui`).
- Keep API contracts typed in one place (`packages/types`).

## 3. Directory structure
```
apps/website     public site, locale routing, booking form
apps/admin       login, dashboard, bookings, machinery, users, audit
packages/ui      design system (shadcn-style, cva + tailwind-merge)
packages/types   DTOs mirroring the Java records
packages/api-client  typed fetch client, no React dependency
packages/i18n    en / hi / bho dictionaries, locale helpers
packages/config  shared tsconfig bases
```

## 4. Technology
Next.js 16 (App Router, Turbopack), React 19, TypeScript 5.9 strict, Tailwind CSS 4,
Zod 4, React Hook Form 7, TanStack Query 5, npm workspaces.

## 5. Important files
- `../next.config.ts` per app: `/api/v1` rewrite, security headers.
- `apps/website/src/app/[locale]/layout.tsx`: root layout, per-locale metadata.
- `apps/website/middleware.ts`: locale redirect and cookie.
- `apps/admin/src/lib/auth.tsx`: in-memory token, silent refresh, `useAuth`.
- `packages/ui/src/styles.css`: `@theme` tokens shared by both apps.

## 6. Interfaces
Calls `/api/v1/*` through the same-origin rewrite. See `docs/API.md`.

## 7. Database tables
None directly. The website reads `/public/site` and `/public/machines`; the admin reads
dashboard, bookings, machines, users and audit endpoints.

## 8. Dependencies on other modules
Requires the Spring API. Both apps build without it (server fetches degrade to null).

## 9. Environment variables
`INTERNAL_API_URL`, `NEXT_PUBLIC_API_BASE` (leave empty), `NEXT_PUBLIC_SITE_URL`.

## 10. How to run
```bash
npm install
npm run dev --workspace=website   # :3000
npm run dev --workspace=admin     # :3001
```

## 11. How to test
`npm run typecheck` and `npm run build --workspaces`. On a 2 GB machine set
`NODE_OPTIONS=--max-old-space-size=900` and `NEXT_TELEMETRY_DISABLED=1`.

## 12. Status
Both apps build. Website: 23 routes prerendered across three locales. Admin: 7 routes.

## 13. Known issues
Bhojpuri is a draft. No Playwright yet. `imageUrl` is always null (no media upload).

## 14. Pending tasks
CMS editing screens, media library, machinery editor, admin localisation.

## 15. Next recommended task
Machinery editor in the admin (create/update machine + rate).

## 16. Decisions
npm workspaces (D-001); rewrite instead of CORS (D-004); token in memory (D-003).
