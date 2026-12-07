# frontend/apps/website/AGENTS.md

## Purpose
The public corporate site: what the business does, what it has, and a form to ask for it.

## Responsibilities
- Render content in English, Hindi and Bhojpuri.
- Show only published machinery; never promise availability.
- Submit enquiries to `POST /api/v1/public/bookings` and show the reference.

## Structure
```
src/app/[locale]/{page,about,divisions,machinery,services,contact,book,not-found}
src/app/globals.css          tailwind + ui tokens + @source for the ui package
src/components/{site-header,site-footer,locale-switcher,machine-card,booking-form}
src/lib/{api,format}.ts      server-side reads, INR and date formatting
middleware.ts                "/" → "/en" (or the kg_locale cookie)
```

## Technology
Next.js 16 App Router, RSC, Tailwind 4, Zod 4, React Hook Form.

## Important files
`src/lib/api.ts` — every read returns `null` instead of throwing, so the site renders with
the API down. `src/components/booking-form.tsx` — client validation plus server field
errors.

## Interfaces
`GET /api/v1/public/site`, `GET /api/v1/public/machines`, `POST /api/v1/public/bookings`.

## Database tables
None. Reads only.

## Dependencies
`@kushwaha/ui`, `@kushwaha/types`, `@kushwaha/api-client`, `@kushwaha/i18n`, the API.

## Environment variables
`INTERNAL_API_URL`, `NEXT_PUBLIC_SITE_URL`.

## Run / test
`npm run dev --workspace=website` · `npm run build --workspace=website`.

## Status
Builds; 23 routes. Home, about, divisions, machinery, services, contact, book, 404.

## Known issues
Homepage copy is in the dictionaries, not the CMS. Bhojpuri needs native review.

## Pending
CMS-driven sections, hero slider, gallery, service area, testimonials (only when real),
Playwright.

## Next recommended task
Read homepage sections from the CMS once the CMS endpoints exist.

## Decisions
Locale in the path (`/en/...`) with a cookie for preference; server reads are
`force-dynamic` where they show live data.
