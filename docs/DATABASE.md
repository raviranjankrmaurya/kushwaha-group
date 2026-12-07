# Database

PostgreSQL 16 (15+ supported). Flyway owns the schema; the executable migrations live in
`backend/spring-api/src/main/resources/db/migration`. `database/` holds the index,
read models and ER notes.

## Migrations

| Version | File | Contents |
|---|---|---|
| V1 | `V1__identity_and_access.sql` | users, roles, permissions, user_roles, role_permissions, refresh_tokens, login_audit, audit_logs |
| V2 | `V2__cms_core.sql` | media_folders, media_assets, cms_pages, cms_page_translations, cms_sections, cms_section_translations, hero_slides, hero_slide_translations, services, service_translations, seo_metadata, navigation_menus, navigation_items, content_revisions, publish_history, site_settings |
| V3 | `V3__machinery.sql` | machine_types, machines, machine_specs, machine_rates, machine_images, machine_usage_logs, machine_maintenance, machine_fuel_logs |
| V4 | `V4__customers_and_bookings.sql` | customers, customer_addresses, customer_notes, bookings, booking_items, booking_status_history, booking_assignments |
| V5 | `V5__reference_data.sql` | reference data only: 13 permissions, 4 roles, their mapping |

**Not yet migrated** (reserved names, Phase 5–6): `landowners`, `land_leases`,
`farm_plots`, `crop_cycles`, `farm_operations`, `farm_expenses`, `harvest_records`,
`warehouses`, `stock_lots`, `stock_movements`, `stock_adjustments`,
`product_categories`, `products`, `product_images`, `product_stock`, `sales_orders`,
`sales_order_items`, `financial_accounts`, `transactions`, `expense_categories`,
`invoices`, `invoice_items`, `payments`, `financial_adjustments`, `employees`,
`employee_assignments`, `attendance`, `repair_jobs`, `job_estimates`, `job_materials`,
`job_status_history`, `workshop_invoices`, `gallery_items`, `testimonials`,
`service_areas`, `notifications`, `system_settings`, `ai_conversations`, `ai_messages`,
`ai_tool_executions`, `ai_feedback`, `ai_provider_configs`, `ai_knowledge_documents`.

## Conventions

- Primary keys are `uuid` with `gen_random_uuid()` (built into PostgreSQL 13+; no
  extension required).
- Timestamps are `timestamptz`, written in UTC.
- Money is `numeric(12,2)`. No `float`, no `double precision`.
- Soft deletion uses `deleted_at timestamptz` plus a partial unique index on the natural
  key, so a deleted row does not block its own replacement.
- Enumerations are `varchar` + `CHECK` constraints rather than PostgreSQL enum types, so
  adding a value is a one-line migration instead of a type rewrite.
- Every filtered or sorted column has an index; partial indexes are used where the query
  always filters (`deleted_at IS NULL`).
- `updated_at` is set by the application (`@PreUpdate`), not by a trigger, so the value
  reflects the application's clock consistently across modules.

## Integrity rules worth knowing

| Rule | Where |
|---|---|
| Email is stored lowercase and unique among live users | `users_email_lowercase`, `users_email_unique` |
| An Indian mobile number is 10 digits starting 6–9 | `customers_phone_check`, plus `Phones` in Java |
| A booking status is one of seven values | `bookings_status_check` |
| A division is one of five values | `machines_division_check`, `bookings_category_check`, `services_division_check` |
| A locale is `en`, `hi` or `bho` | every `*_translations` table |
| One row in `site_settings` | `site_settings_single_row` (`id = 1`) |
| A rate window cannot end before it starts | `machine_rates_window_check` |
| A refresh token expiry is after issue | `refresh_tokens_expiry_check` |

## Read models

`database/views/001_read_models.sql` creates:

- `v_machine_utilisation_month` — per-machine days available, worked, in maintenance and
  revenue for the current month; consumed by `analytics-service`.
- `v_booking_pipeline` — counts per booking status with the oldest and newest timestamp.

Apply them after the migrations. They are views, so they can be recreated at any time.

## Running migrations

```bash
# Flyway runs at API start
cd backend/spring-api && mvn spring-boot:run

# or explicitly
mvn -B flyway:migrate -Dflyway.url="$DATABASE_URL" \
    -Dflyway.user="$DATABASE_USER" -Dflyway.password="$DATABASE_PASSWORD"
```

`validate-on-migrate` is on: a checksum mismatch stops the application instead of
silently diverging. Migrations are append-only; never edit a file that has run anywhere.

## Rollback

Flyway's community edition has no undo. The policy is therefore forward-only:

1. Add a new migration that reverses the change.
2. For a destructive change, first copy the affected rows into a `*_archive` table.
3. Take a backup before every production migration (`docs/DEPLOYMENT.md`).
