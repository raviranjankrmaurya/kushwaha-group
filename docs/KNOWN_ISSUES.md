# Known issues

## Verification gaps

1. **The API has never booted.** CI migrates the schema against PostgreSQL 16 and the unit
   tests pass, but nothing has started the application, so bean wiring and the JPA mappings
   are still unproven. `ddl-auto: none` deliberately hides mapping drift instead of failing.
   First task: `docker compose up -d postgres && mvn spring-boot:run`.
2. **The admin dashboard has never rendered real data.** It needs the running API.
3. **`cargo fmt` has not been run.** The tree compiles, passes clippy and 39 tests, but the
   formatting check is non-blocking in CI until someone runs `cargo fmt --all`.
4. **Docker images have not been built** (no Docker in the environment that wrote them).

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
