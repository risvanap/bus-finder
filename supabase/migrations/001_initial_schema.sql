-- BUS FINDER: Initial PostgreSQL Schema for Supabase
-- Implements the 7 required tables:
--   1. schedule_sources
--   2. route_groups
--   3. route_directions
--   4. bus_operators
--   5. bus_schedules
--   6. admin_users
--   7. schedule_change_logs

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Schedule Sources (Locked strictly to Poster 1 and Poster 2)
CREATE TABLE public.schedule_sources (
    id TEXT PRIMARY KEY CHECK (id IN ('poster_1', 'poster_2')),
    title_en TEXT NOT NULL,
    title_ml TEXT NOT NULL,
    publication_date DATE NULL,
    is_date_known BOOLEAN NOT NULL,
    date_note_en TEXT NOT NULL,
    date_note_ml TEXT NOT NULL,
    historical_disclaimer_en TEXT NOT NULL,
    historical_disclaimer_ml TEXT NOT NULL,
    image_storage_path TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_source_poster_dates CHECK (
        (id = 'poster_1' AND publication_date = DATE '2022-06-01' AND is_date_known = TRUE)
        OR
        (id = 'poster_2' AND publication_date IS NULL AND is_date_known = FALSE)
    )
);

-- 2. Route Groups (One group per source poster)
CREATE TABLE public.route_groups (
    id TEXT PRIMARY KEY CHECK (id IN ('poster_1_group', 'poster_2_group')),
    source_id TEXT NOT NULL UNIQUE REFERENCES public.schedule_sources(id),
    title_en TEXT NOT NULL,
    title_ml TEXT NOT NULL,
    subtitle_en TEXT NOT NULL,
    subtitle_ml TEXT NOT NULL,
    display_order SMALLINT NOT NULL UNIQUE
);

-- 3. Route Directions (Strictly the 4 permitted directions)
CREATE TABLE public.route_directions (
    id TEXT PRIMARY KEY CHECK (id IN (
        'towards_wandoor',
        'towards_pookkottupadam',
        'wandoor_to_palamadam',
        'palamadam_to_wandoor'
    )),
    slug TEXT NOT NULL UNIQUE CHECK (slug IN (
        'towards-wandoor',
        'towards-pookkottupadam',
        'wandoor-to-palamadam',
        'palamadam-to-wandoor'
    )),
    route_group_id TEXT NOT NULL REFERENCES public.route_groups(id),
    source_id TEXT NOT NULL REFERENCES public.schedule_sources(id),
    origin_en TEXT NULL,
    origin_ml TEXT NULL,
    destination_en TEXT NOT NULL,
    destination_ml TEXT NOT NULL,
    direction_label_en TEXT NOT NULL,
    direction_label_ml TEXT NOT NULL,
    display_order SMALLINT NOT NULL UNIQUE
);

-- 4. Bus Operators / Managed Bus Names
CREATE TABLE public.bus_operators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_en TEXT NOT NULL,
    name_ml TEXT NULL,
    raw_poster_name TEXT NOT NULL,
    notes_en TEXT NULL,
    notes_ml TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bus_operators_active ON public.bus_operators (is_active, name_en);

-- 5. Bus Schedules (Transcribed exclusively from Poster 1 and Poster 2)
CREATE TABLE public.bus_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id TEXT NOT NULL REFERENCES public.schedule_sources(id),
    route_direction_id TEXT NOT NULL REFERENCES public.route_directions(id),
    bus_operator_id UUID NULL REFERENCES public.bus_operators(id) ON DELETE SET NULL,
    departure_time TIME NULL, -- NULL allowed only when original print is illegible
    raw_time_text TEXT NOT NULL, -- Exact time text printed on the poster
    bus_name_en TEXT NULL,
    bus_name_ml TEXT NULL,
    service_note_en TEXT NULL,
    service_note_ml TEXT NULL,
    raw_poster_text TEXT NOT NULL, -- Verbatim line from poster
    poster_row_reference TEXT NULL,
    verification_status TEXT NOT NULL DEFAULT 'unverified'
        CHECK (verification_status IN ('verified', 'unclear', 'unverified')),
    unclear_reason_en TEXT NULL,
    unclear_reason_ml TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    verified_by UUID NULL REFERENCES auth.users(id),
    verified_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_unclear_requires_reason CHECK (
        verification_status <> 'unclear'
        OR (
            COALESCE(NULLIF(TRIM(unclear_reason_en), ''), NULL) IS NOT NULL
            AND COALESCE(NULLIF(TRIM(unclear_reason_ml), ''), NULL) IS NOT NULL
        )
    ),
    CONSTRAINT chk_missing_time_must_be_unclear CHECK (
        departure_time IS NOT NULL OR verification_status = 'unclear'
    )
);

CREATE INDEX idx_bus_schedules_direction_sort
    ON public.bus_schedules (route_direction_id, sort_order, departure_time);
CREATE INDEX idx_bus_schedules_status
    ON public.bus_schedules (verification_status, is_active);

-- Enforce that bus_schedules.source_id always matches route_directions.source_id
CREATE OR REPLACE FUNCTION public.enforce_schedule_source_match()
RETURNS TRIGGER AS $$
DECLARE
    expected_source_id TEXT;
BEGIN
    SELECT source_id INTO expected_source_id
    FROM public.route_directions
    WHERE id = NEW.route_direction_id;

    IF expected_source_id IS NULL THEN
        RAISE EXCEPTION 'Invalid route_direction_id: %', NEW.route_direction_id;
    END IF;

    IF NEW.source_id <> expected_source_id THEN
        RAISE EXCEPTION 'source_id (%) does not match direction source_id (%)', NEW.source_id, expected_source_id;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bus_schedules_source_match
    BEFORE INSERT OR UPDATE ON public.bus_schedules
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_schedule_source_match();

-- 6. Admin Users (Linked to Supabase Auth)
CREATE TABLE public.admin_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('verifier', 'super_admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Schedule Change Logs (Immutable audit history)
CREATE TABLE public.schedule_change_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NULL REFERENCES public.bus_schedules(id) ON DELETE SET NULL,
    admin_id UUID NOT NULL REFERENCES public.admin_users(id),
    action TEXT NOT NULL CHECK (action IN (
        'created',
        'updated',
        'verified',
        'flagged_unclear',
        'activated',
        'deactivated',
        'deleted'
    )),
    previous_data JSONB NULL,
    new_data JSONB NOT NULL,
    comment TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_schedule_change_logs_created ON public.schedule_change_logs (created_at DESC);
