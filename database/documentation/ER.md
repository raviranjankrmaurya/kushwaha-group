# Entity relationships

Read with `docs/DATABASE.md`; this file is the quick map.

## Identity and access
```
users ──< user_roles >── roles ──< role_permissions >── permissions
  │                        │
  └──< refresh_tokens      └── (system roles: OWNER, MANAGER, ACCOUNTANT, OPERATOR)
  └──< login_audit
  └──< audit_logs (actor_user_id, nullable: system actions have no actor)
```

## CMS
```
media_folders ──< media_assets ──< machine_images >── machines
cms_pages ──< cms_page_translations      (unique: page + locale)
cms_pages ──< cms_sections ──< cms_section_translations
hero_slides ──< hero_slide_translations   (images reference media_assets)
services ──< service_translations
navigation_menus ──< navigation_items (self-referencing parent_id, targets a page or a url)
seo_metadata: polymorphic (entity_type, entity_id, locale) unique triple
content_revisions: polymorphic snapshot history, (entity_type, entity_id, revision) unique
site_settings: single row, id = 1, enforced by CHECK
```

## Machinery
```
machine_types ──< machines ──< machine_specs
                        ├──< machine_rates        (active rate = is_active and valid_to is null)
                        ├──< machine_images >── media_assets
                        ├──< machine_usage_logs   (booking_id is a soft reference, no FK yet)
                        ├──< machine_maintenance
                        └──< machine_fuel_logs
```

## Customers and bookings
```
customers ──< customer_addresses
          ├──< customer_notes
          └──< bookings ──< booking_items
                        ├──< booking_status_history
                        ├──< booking_assignments
                        └──> machines (nullable, ON DELETE SET NULL)
```

## Deliberate gaps (documented, not accidental)
- `machine_usage_logs.booking_id` has no foreign key yet, because the ERP booking
  module that will own it is Phase 5. Adding the FK then is a one-line migration.
- Warehouse, workshop, farming, finance and employee tables are not migrated yet.
  Their names are reserved in `docs/DATABASE.md` so migrations do not collide.
