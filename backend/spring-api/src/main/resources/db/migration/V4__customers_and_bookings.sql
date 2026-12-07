-- ---------------------------------------------------------------------------
-- V4 — customers and public bookings. Visitors book without an account; the
-- administrator confirms every booking. No availability is promised up front.
-- ---------------------------------------------------------------------------

CREATE TABLE customers (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name       varchar(160) NOT NULL,
    phone      varchar(20) NOT NULL,
    village    varchar(120),
    notes      text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    deleted_at timestamptz,
    CONSTRAINT customers_phone_check CHECK (phone ~ '^[6-9][0-9]{9}$')
);

CREATE UNIQUE INDEX customers_phone_unique ON customers (phone) WHERE deleted_at IS NULL;

CREATE TABLE customer_addresses (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    label       varchar(60),
    line1       varchar(200) NOT NULL,
    line2       varchar(200),
    village     varchar(120),
    block       varchar(120),
    district    varchar(120),
    state       varchar(120),
    pincode     varchar(10),
    is_primary  boolean NOT NULL DEFAULT false,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE customer_notes (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id uuid NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
    note        text NOT NULL,
    created_by  uuid REFERENCES users (id) ON DELETE SET NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE bookings (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reference         varchar(24) NOT NULL UNIQUE,
    customer_id       uuid NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
    service_category  varchar(20),
    machine_id        uuid REFERENCES machines (id) ON DELETE SET NULL,
    machine_or_service varchar(160),
    preferred_date    date,
    land_area         varchar(120),
    service_location  varchar(200),
    instructions      text,
    status            varchar(16) NOT NULL DEFAULT 'PENDING',
    source            varchar(20) NOT NULL DEFAULT 'WEBSITE',
    admin_notes       text,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT bookings_status_check
        CHECK (status IN ('PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT bookings_category_check
        CHECK (service_category IS NULL OR service_category IN ('AGRO', 'MACHINERY', 'ENGINEERING', 'TRADE', 'INFRA')),
    CONSTRAINT bookings_source_check CHECK (source IN ('WEBSITE', 'PHONE', 'WALK_IN', 'WHATSAPP'))
);

CREATE INDEX bookings_status_created_idx ON bookings (status, created_at DESC);
CREATE INDEX bookings_customer_idx ON bookings (customer_id, created_at DESC);
CREATE INDEX bookings_duplicate_guard_idx ON bookings (customer_id, service_category, preferred_date, created_at);

CREATE TABLE booking_items (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id  uuid NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
    description varchar(200) NOT NULL,
    quantity    numeric(10, 2),
    unit        varchar(40),
    created_at  timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT booking_items_quantity_check CHECK (quantity IS NULL OR quantity > 0)
);

CREATE TABLE booking_status_history (
    id           bigserial PRIMARY KEY,
    booking_id   uuid NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
    from_status  varchar(16),
    to_status    varchar(16) NOT NULL,
    note         varchar(500),
    changed_by   uuid REFERENCES users (id) ON DELETE SET NULL,
    changed_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX booking_status_history_booking_idx ON booking_status_history (booking_id, changed_at);

CREATE TABLE booking_assignments (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id  uuid NOT NULL REFERENCES bookings (id) ON DELETE CASCADE,
    machine_id  uuid REFERENCES machines (id) ON DELETE SET NULL,
    assigned_at timestamptz NOT NULL DEFAULT now(),
    released_at timestamptz,
    note        varchar(300)
);
