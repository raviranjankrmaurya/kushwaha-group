-- ---------------------------------------------------------------------------
-- V3 — machinery and equipment. No horsepower, brand, model or rate is seeded:
-- every value is entered by the owner through the admin dashboard.
-- ---------------------------------------------------------------------------

CREATE TABLE machine_types (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code       varchar(60) NOT NULL UNIQUE,
    name       varchar(120) NOT NULL,
    division   varchar(20) NOT NULL DEFAULT 'MACHINERY',
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT machine_types_division_check
        CHECK (division IN ('AGRO', 'MACHINERY', 'ENGINEERING', 'TRADE', 'INFRA'))
);

CREATE TABLE machines (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code            varchar(60) NOT NULL UNIQUE,
    name            varchar(160) NOT NULL,
    division        varchar(20) NOT NULL,
    machine_type_id uuid REFERENCES machine_types (id) ON DELETE SET NULL,
    brand           varchar(80),
    model           varchar(80),
    horsepower      numeric(6, 2),
    description     text,
    technical_specs text,
    availability    varchar(16) NOT NULL DEFAULT 'AVAILABLE',
    featured        boolean NOT NULL DEFAULT false,
    display_order   integer NOT NULL DEFAULT 0,
    booking_enabled boolean NOT NULL DEFAULT true,
    primary_image_id uuid REFERENCES media_assets (id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    deleted_at      timestamptz,
    CONSTRAINT machines_division_check
        CHECK (division IN ('AGRO', 'MACHINERY', 'ENGINEERING', 'TRADE', 'INFRA')),
    CONSTRAINT machines_availability_check
        CHECK (availability IN ('AVAILABLE', 'BOOKED', 'MAINTENANCE', 'INACTIVE')),
    CONSTRAINT machines_horsepower_check CHECK (horsepower IS NULL OR horsepower > 0)
);

CREATE INDEX machines_public_idx ON machines (division, display_order)
    WHERE deleted_at IS NULL AND availability <> 'INACTIVE';

CREATE TABLE machine_specs (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id uuid NOT NULL REFERENCES machines (id) ON DELETE CASCADE,
    label      varchar(120) NOT NULL,
    value      varchar(300) NOT NULL,
    position   integer NOT NULL DEFAULT 0,
    UNIQUE (machine_id, label)
);

CREATE TABLE machine_rates (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id        uuid NOT NULL REFERENCES machines (id) ON DELETE CASCADE,
    rate              numeric(12, 2) NOT NULL,
    unit              varchar(40) NOT NULL,
    operator_included boolean,
    diesel_included   boolean,
    valid_from        date NOT NULL DEFAULT current_date,
    valid_to          date,
    is_active         boolean NOT NULL DEFAULT true,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT machine_rates_amount_check CHECK (rate >= 0),
    CONSTRAINT machine_rates_window_check CHECK (valid_to IS NULL OR valid_to >= valid_from)
);

CREATE INDEX machine_rates_machine_idx ON machine_rates (machine_id, valid_from DESC) WHERE is_active;

CREATE TABLE machine_images (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id uuid NOT NULL REFERENCES machines (id) ON DELETE CASCADE,
    media_id   uuid NOT NULL REFERENCES media_assets (id) ON DELETE CASCADE,
    position   integer NOT NULL DEFAULT 0,
    is_primary boolean NOT NULL DEFAULT false,
    UNIQUE (machine_id, media_id)
);

CREATE TABLE machine_usage_logs (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id     uuid NOT NULL REFERENCES machines (id) ON DELETE CASCADE,
    booking_id     uuid,
    operator_name  varchar(160),
    started_at     timestamptz NOT NULL,
    ended_at       timestamptz,
    hours_worked   numeric(8, 2),
    notes          varchar(500),
    created_at     timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT machine_usage_window_check CHECK (ended_at IS NULL OR ended_at >= started_at)
);

CREATE TABLE machine_maintenance (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id   uuid NOT NULL REFERENCES machines (id) ON DELETE CASCADE,
    kind         varchar(40) NOT NULL,
    description  text,
    cost         numeric(12, 2),
    performed_at date NOT NULL,
    vendor       varchar(160),
    next_due_on  date,
    created_at   timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT machine_maintenance_kind_check
        CHECK (kind IN ('SERVICE', 'REPAIR', 'TYRE', 'FUEL_SYSTEM', 'OTHER')),
    CONSTRAINT machine_maintenance_cost_check CHECK (cost IS NULL OR cost >= 0)
);

CREATE INDEX machine_maintenance_machine_idx ON machine_maintenance (machine_id, performed_at DESC);

CREATE TABLE machine_fuel_logs (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    machine_id  uuid NOT NULL REFERENCES machines (id) ON DELETE CASCADE,
    filled_on   date NOT NULL,
    litres      numeric(10, 2) NOT NULL,
    rate_per_litre numeric(10, 2),
    amount      numeric(12, 2),
    odometer_km numeric(10, 1),
    created_at  timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT machine_fuel_litres_check CHECK (litres > 0)
);
