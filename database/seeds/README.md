# Seeds

There is **no business seed data** in this repository, by design.

The platform must never invent a machine horsepower, a rental rate, an acreage, a
customer, an employee or a rupee of revenue. Those values are entered by the owner
through the admin dashboard.

Reference data lives in Flyway migrations instead, because it is part of the schema
contract:

- `V5__reference_data.sql` — roles, permissions, role-permission mappings.

To create the first (and currently only) user, set `BOOTSTRAP_ADMIN_EMAIL`,
`BOOTSTRAP_ADMIN_PASSWORD` and `BOOTSTRAP_ADMIN_NAME` before the first API start.
The API creates that account once and ignores the variables afterwards.

For a demo environment, an optional fixture file may be added here — but it must be
loaded explicitly, must be labelled `NON-PRODUCTION`, and must never be applied by
`docker compose up`.
