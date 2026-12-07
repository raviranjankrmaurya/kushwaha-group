# Known issues

## Verification gaps (highest priority)

1. **Migrations have never run against PostgreSQL.** They parse, and the constraints are
   reviewed by hand, but no server was reachable during the build. First task: start the
   stack and run `mvn spring-boot:run`. A `CHECK` typo or an index on a missing column
   would surface immediately.
2. **Rust has never been compiled.** Expect a handful of small fixes (an unused import, a
   trait bound on `sqlx::query_as` tuple mapping). The logic and tests are written.
3. **The API has never booted**, so bean wiring is unproven. The most likely first error
   is a JPA mapping mismatch — which `ddl-auto: none` deliberately hides rather than fails.

## Functional gaps

4. Machinery is read-only in the admin. The website will show the empty state until a
   machinery editor exists (Phase 3).
5. The homepage copy lives in the i18n dictionaries, not in the CMS. Editing it needs a
   deployment, which is exactly what the CMS is meant to remove.
6. `imageUrl` is always `null` in the machine DTO: no media upload yet.
7. Bhojpuri strings are a draft; several are my best approximation and need a native
   speaker from Rohtas district.
8. Booking status `ASSIGNED` records history but does not yet record *which* machine or
   operator — `booking_assignments` is created but unused.
9. No email or SMS notification on booking. The owner sees it only in the dashboard.
10. The admin is English-only. The spec asks for a localised admin experience; the
    dictionaries exist, the admin does not use them yet.

## Technical debt

11. `machine_usage_logs.booking_id` has no foreign key (the ERP booking model owns it
    later). Documented in `database/documentation/ER.md`.
12. `LoginThrottle` is per-instance and resets on restart. Fine for one admin, wrong for
    two replicas.
13. The login page's `useEffect` redirect fires after the auth check; a slow refresh shows
    the login form for a moment before redirecting. Cosmetic.
14. `booking_status_history` has no index on `changed_by`; add it when reporting on
    operator activity.
15. Two Next.js apps duplicate their `next.config.ts` rewrite and headers. Extract to
    `frontend/packages/config` when a third app appears.
