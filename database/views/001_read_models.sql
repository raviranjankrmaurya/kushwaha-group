-- ---------------------------------------------------------------------------
-- Read models for the Rust analytics service and for reporting.
-- Apply after the Flyway migrations:  psql "$DATABASE_URL" -f database/views/001_read_models.sql
-- These are views, never tables: the Java API stays the only writer.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE VIEW v_machine_utilisation_month AS
WITH bounds AS (
    SELECT date_trunc('month', current_date)::date AS month_start,
           (date_trunc('month', current_date) + interval '1 month - 1 day')::date AS month_end
),
booking_days AS (
    SELECT b.machine_id,
           count(DISTINCT d)::int AS worked_days
    FROM bookings b
    CROSS JOIN bounds
    CROSS JOIN LATERAL generate_series(
        greatest(coalesce(b.preferred_date, bounds.month_start), bounds.month_start),
        least(coalesce(b.preferred_date, bounds.month_end), bounds.month_end),
        interval '1 day') AS d
    WHERE b.machine_id IS NOT NULL
      AND b.status IN ('CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED')
    GROUP BY b.machine_id
),
maintenance_days AS (
    SELECT m.machine_id,
           count(DISTINCT d)::int AS maintenance_days
    FROM machine_maintenance m
    CROSS JOIN bounds
    CROSS JOIN LATERAL generate_series(
        greatest(m.performed_at, bounds.month_start),
        least(coalesce(m.next_due_on, m.performed_at), bounds.month_end),
        interval '1 day') AS d
    GROUP BY m.machine_id
),
revenue AS (
    SELECT b.machine_id, coalesce(sum(r.rate), 0)::numeric(14, 2) AS rupees
    FROM bookings b
    JOIN machine_rates r ON r.machine_id = b.machine_id AND r.is_active
    CROSS JOIN bounds
    WHERE b.status = 'COMPLETED'
      AND b.created_at::date BETWEEN bounds.month_start AND bounds.month_end
    GROUP BY b.machine_id
)
SELECT m.id::text AS machine_id,
       m.name AS machine_name,
       (bounds.month_end - bounds.month_start + 1) AS available_days,
       coalesce(bd.worked_days, 0) AS worked_days,
       coalesce(md.maintenance_days, 0) AS maintenance_days,
       coalesce(rv.rupees, 0) AS revenue_paise,
       CASE
           WHEN (bounds.month_end - bounds.month_start + 1) - coalesce(md.maintenance_days, 0) <= 0 THEN 0
           ELSE round(
               coalesce(bd.worked_days, 0)::numeric * 10000
               / ((bounds.month_end - bounds.month_start + 1) - coalesce(md.maintenance_days, 0)), 0)
       END AS utilisation_basis_points
FROM machines m
CROSS JOIN bounds
LEFT JOIN booking_days bd ON bd.machine_id = m.id
LEFT JOIN maintenance_days md ON md.machine_id = m.id
LEFT JOIN revenue rv ON rv.machine_id = m.id
WHERE m.deleted_at IS NULL
  AND m.availability <> 'INACTIVE';

COMMENT ON VIEW v_machine_utilisation_month IS
    'Current-month machine utilisation for analytics-service. revenue_paise is rupees x 100 in the source rate table; the service multiplies by 100 when exposing paise.';

CREATE OR REPLACE VIEW v_booking_pipeline AS
SELECT status,
       count(*) AS total,
       min(created_at) AS oldest,
       max(created_at) AS newest
FROM bookings
GROUP BY status;
