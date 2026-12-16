-- BUS FINDER: Initial PostgreSQL Schema for Supabase
-- Strictly enforces source poster restrictions (Poster 1 and Poster 2 only).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Source Posters (Locked to poster_1 and poster_2)
CREATE TABLE public.posters (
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
    CONSTRAINT chk_poster_dates CHECK (
        (id = 'poster_1' AND publication_date = DATE '2022-06-01' AND is_date_known = TRUE)
        OR
        (id = 'poster_2' AND publication_date IS NULL AND is_date_known = FALSE)
    )
);

-- 2. Locations (Strictly limited to the three poster locations)
CREATE TABLE public.locations (
    id TEXT PRIMARY KEY CHECK (id IN ('wandoor', 'pookkottumpadam', 'palamadam')),
    name_en TEXT NOT NULL,
    name_ml TEXT NOT NULL
);

-- 3. Fixed Routes (Strictly the 4 documented directions)
CREATE TABLE public.routes (
    id TEXT PRIMARY KEY CHECK (id IN (
        'poster1_towards_wandoor',
        'poster1_towards_pookkottumpadam',
        'poster2_wandoor_to_palamadam',
        'poster2_palamadam_to_wandoor'
    )),
    slug TEXT NOT NULL UNIQUE,
    poster_id TEXT NOT NULL REFERENCES public.posters(id),
    origin_location_id TEXT NULL REFERENCES public.locations(id),
    destination_location_id TEXT NOT NULL REFERENCES public.locations(id),
    direction_label_en TEXT NOT NULL,
    direction_label_ml TEXT NOT NULL,
    display_order SMALLINT NOT NULL UNIQUE
);

-- 4. Timetable Entries (Transcribed exclusively from Poster 1 and Poster 2)
CREATE TABLE public.timetable_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poster_id TEXT NOT NULL REFERENCES public.posters(id),
    route_id TEXT NOT NULL REFERENCES public.routes(id),
    departure_time TIME NULL, -- NULL permitted only when original print is illegible
    raw_time_text TEXT NOT NULL, -- Exact time string as printed on the poster
    bus_name_en TEXT NULL,
    bus_name_ml TEXT NULL,
    service_note_en TEXT NULL,
    service_note_ml TEXT NULL,
    raw_poster_text TEXT NOT NULL, -- Verbatim source line for auditability
    poster_row_reference TEXT NULL,
    verification_status TEXT NOT NULL DEFAULT 'unverified'
        CHECK (verification_status IN ('verified', 'unclear', 'unverified')),
    unclear_reason_en TEXT NULL,
    unclear_reason_ml TEXT NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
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

CREATE INDEX idx_timetable_route_sort
    ON public.timetable_entries (route_id, sort_order, departure_time);
CREATE INDEX idx_timetable_verification
    ON public.timetable_entries (verification_status);

-- Ensure entry poster_id always matches its route's poster_id
CREATE OR REPLACE FUNCTION public.enforce_entry_poster_match()
RETURNS TRIGGER AS $$
DECLARE
    expected_poster_id TEXT;
BEGIN
    SELECT poster_id INTO expected_poster_id
    FROM public.routes
    WHERE id = NEW.route_id;

    IF expected_poster_id IS NULL THEN
        RAISE EXCEPTION 'Invalid route_id: %', NEW.route_id;
    END IF;

    IF NEW.poster_id <> expected_poster_id THEN
        RAISE EXCEPTION 'poster_id (%) does not match route poster_id (%)', NEW.poster_id, expected_poster_id;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_timetable_entries_poster_match
    BEFORE INSERT OR UPDATE ON public.timetable_entries
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_entry_poster_match();

-- 5. Admin Profiles (Linked to Supabase Auth)
CREATE TABLE public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('verifier', 'super_admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Verification & Change Audit Logs (Append-only)
CREATE TABLE public.verification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id UUID NOT NULL REFERENCES public.timetable_entries(id) ON DELETE CASCADE,
    admin_id UUID NOT NULL REFERENCES public.admin_profiles(id),
    action TEXT NOT NULL CHECK (action IN (
        'created',
        'updated',
        'verified',
        'flagged_unclear',
        'published',
        'unpublished'
    )),
    previous_data JSONB NULL,
    new_data JSONB NOT NULL,
    comment TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_verification_logs_entry ON public.verification_logs (entry_id, created_at DESC);
