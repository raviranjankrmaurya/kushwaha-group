-- ---------------------------------------------------------------------------
-- V2 — CMS core: media, pages, sections, hero slides, services, navigation,
-- site settings, revisions. Content is empty until an administrator adds it.
-- ---------------------------------------------------------------------------

CREATE TABLE media_folders (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name        varchar(120) NOT NULL,
    parent_id   uuid REFERENCES media_folders (id) ON DELETE CASCADE,
    path        varchar(500) NOT NULL UNIQUE,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE media_assets (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    folder_id         uuid REFERENCES media_folders (id) ON DELETE SET NULL,
    object_key        varchar(500) NOT NULL UNIQUE,
    original_filename varchar(255) NOT NULL,
    content_type      varchar(120) NOT NULL,
    byte_size         bigint NOT NULL,
    width             integer,
    height            integer,
    alt_text          varchar(300),
    title             varchar(200),
    checksum_sha256   char(64),
    uploaded_by       uuid REFERENCES users (id) ON DELETE SET NULL,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),
    deleted_at        timestamptz,
    CONSTRAINT media_assets_size_check CHECK (byte_size > 0)
);

CREATE INDEX media_assets_folder_idx ON media_assets (folder_id) WHERE deleted_at IS NULL;

CREATE TABLE cms_pages (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug           varchar(160) NOT NULL UNIQUE,
    template       varchar(60) NOT NULL DEFAULT 'standard',
    status         varchar(16) NOT NULL DEFAULT 'DRAFT',
    published_at   timestamptz,
    scheduled_for  timestamptz,
    created_by     uuid REFERENCES users (id) ON DELETE SET NULL,
    updated_by     uuid REFERENCES users (id) ON DELETE SET NULL,
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    deleted_at     timestamptz,
    CONSTRAINT cms_pages_status_check
        CHECK (status IN ('DRAFT', 'IN_REVIEW', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED')),
    CONSTRAINT cms_pages_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE INDEX cms_pages_status_idx ON cms_pages (status) WHERE deleted_at IS NULL;

CREATE TABLE cms_page_translations (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id          uuid NOT NULL REFERENCES cms_pages (id) ON DELETE CASCADE,
    locale           varchar(8) NOT NULL,
    title            varchar(200) NOT NULL,
    meta_title       varchar(200),
    meta_description varchar(320),
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT cms_page_translations_locale_check CHECK (locale IN ('en', 'hi', 'bho')),
    UNIQUE (page_id, locale)
);

CREATE TABLE cms_sections (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id       uuid NOT NULL REFERENCES cms_pages (id) ON DELETE CASCADE,
    section_type  varchar(60) NOT NULL,
    position      integer NOT NULL,
    enabled       boolean NOT NULL DEFAULT true,
    layout        varchar(60),
    config        jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT cms_sections_position_check CHECK (position >= 0),
    UNIQUE (page_id, position)
);

CREATE TABLE cms_section_translations (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id  uuid NOT NULL REFERENCES cms_sections (id) ON DELETE CASCADE,
    locale      varchar(8) NOT NULL,
    heading     varchar(200),
    subheading  varchar(300),
    body        text,
    CONSTRAINT cms_section_translations_locale_check CHECK (locale IN ('en', 'hi', 'bho')),
    UNIQUE (section_id, locale)
);

CREATE TABLE hero_slides (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    position         integer NOT NULL,
    enabled          boolean NOT NULL DEFAULT true,
    image_desktop_id uuid REFERENCES media_assets (id) ON DELETE SET NULL,
    image_mobile_id  uuid REFERENCES media_assets (id) ON DELETE SET NULL,
    cta_primary_url  varchar(300),
    cta_secondary_url varchar(300),
    autoplay_ms      integer NOT NULL DEFAULT 6000,
    starts_at        timestamptz,
    ends_at          timestamptz,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT hero_slides_position_check CHECK (position >= 0),
    CONSTRAINT hero_slides_autoplay_check CHECK (autoplay_ms BETWEEN 2000 AND 20000)
);

CREATE TABLE hero_slide_translations (
    id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slide_id             uuid NOT NULL REFERENCES hero_slides (id) ON DELETE CASCADE,
    locale               varchar(8) NOT NULL,
    heading              varchar(200) NOT NULL,
    description          varchar(500),
    cta_primary_label    varchar(80),
    cta_secondary_label  varchar(80),
    CONSTRAINT hero_slide_translations_locale_check CHECK (locale IN ('en', 'hi', 'bho')),
    UNIQUE (slide_id, locale)
);

CREATE TABLE services (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code        varchar(60) NOT NULL UNIQUE,
    division    varchar(20) NOT NULL,
    is_active   boolean NOT NULL DEFAULT true,
    position    integer NOT NULL DEFAULT 0,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT services_division_check
        CHECK (division IN ('AGRO', 'MACHINERY', 'ENGINEERING', 'TRADE', 'INFRA'))
);

CREATE TABLE service_translations (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    service_id  uuid NOT NULL REFERENCES services (id) ON DELETE CASCADE,
    locale      varchar(8) NOT NULL,
    name        varchar(160) NOT NULL,
    summary     varchar(400),
    details     text,
    CONSTRAINT service_translations_locale_check CHECK (locale IN ('en', 'hi', 'bho')),
    UNIQUE (service_id, locale)
);

CREATE TABLE seo_metadata (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type   varchar(40) NOT NULL,
    entity_id     uuid NOT NULL,
    locale        varchar(8) NOT NULL,
    title         varchar(200),
    description   varchar(320),
    canonical_url varchar(500),
    og_image_id   uuid REFERENCES media_assets (id) ON DELETE SET NULL,
    no_index      boolean NOT NULL DEFAULT false,
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT seo_metadata_locale_check CHECK (locale IN ('en', 'hi', 'bho')),
    UNIQUE (entity_type, entity_id, locale)
);

CREATE TABLE navigation_menus (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code       varchar(40) NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE navigation_items (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    menu_id    uuid NOT NULL REFERENCES navigation_menus (id) ON DELETE CASCADE,
    parent_id  uuid REFERENCES navigation_items (id) ON DELETE CASCADE,
    page_id    uuid REFERENCES cms_pages (id) ON DELETE SET NULL,
    position   integer NOT NULL DEFAULT 0,
    label      varchar(120) NOT NULL,
    url        varchar(300),
    enabled    boolean NOT NULL DEFAULT true,
    CONSTRAINT navigation_items_target_check CHECK (page_id IS NOT NULL OR url IS NOT NULL)
);

CREATE INDEX navigation_items_menu_idx ON navigation_items (menu_id, position);

CREATE TABLE content_revisions (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type  varchar(40) NOT NULL,
    entity_id    uuid NOT NULL,
    revision     integer NOT NULL,
    snapshot     jsonb NOT NULL,
    created_by   uuid REFERENCES users (id) ON DELETE SET NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (entity_type, entity_id, revision)
);

CREATE TABLE publish_history (
    id          bigserial PRIMARY KEY,
    entity_type varchar(40) NOT NULL,
    entity_id   uuid NOT NULL,
    action      varchar(40) NOT NULL,
    actor_id    uuid REFERENCES users (id) ON DELETE SET NULL,
    note        varchar(500),
    created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE site_settings (
    id         smallint PRIMARY KEY DEFAULT 1,
    brand_name varchar(120) NOT NULL,
    tagline    varchar(200) NOT NULL,
    descriptor varchar(200) NOT NULL,
    location   varchar(200) NOT NULL,
    phone      varchar(20),
    whatsapp   varchar(20),
    email      varchar(320),
    address    varchar(400),
    updated_by uuid REFERENCES users (id) ON DELETE SET NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT site_settings_single_row CHECK (id = 1)
);

INSERT INTO site_settings (id, brand_name, tagline, descriptor, location)
VALUES (1, 'KUSHWAHA GROUP', 'Building Rural Progress',
        'AGRICULTURE • MACHINERY • ENGINEERING', 'Dinara, Rohtas, Bihar, India');
