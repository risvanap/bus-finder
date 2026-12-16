-- BUS FINDER: Row-Level Security (RLS) & Storage Policies

ALTER TABLE public.posters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions for active admin role checks
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_profiles
        WHERE id = auth.uid()
          AND is_active = TRUE
    );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_profiles
        WHERE id = auth.uid()
          AND is_active = TRUE
          AND role = 'super_admin'
    );
$$;

-- 1. posters: Public read; only super_admin may update image_storage_path
CREATE POLICY "Public can read posters"
    ON public.posters FOR SELECT
    TO anon, authenticated
    USING (TRUE);

CREATE POLICY "Super admins can update posters"
    ON public.posters FOR UPDATE
    TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 2. locations: Public read only (immutable via migrations)
CREATE POLICY "Public can read locations"
    ON public.locations FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- 3. routes: Public read only (immutable via migrations)
CREATE POLICY "Public can read routes"
    ON public.routes FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- 4. timetable_entries: Public reads published rows; active admins manage entries
CREATE POLICY "Public can read published timetable entries"
    ON public.timetable_entries FOR SELECT
    TO anon
    USING (is_published = TRUE);

CREATE POLICY "Authenticated users read published or admin all"
    ON public.timetable_entries FOR SELECT
    TO authenticated
    USING (is_published = TRUE OR public.is_active_admin());

CREATE POLICY "Active admins can insert timetable entries"
    ON public.timetable_entries FOR INSERT
    TO authenticated
    WITH CHECK (public.is_active_admin());

CREATE POLICY "Active admins can update timetable entries"
    ON public.timetable_entries FOR UPDATE
    TO authenticated
    USING (public.is_active_admin())
    WITH CHECK (public.is_active_admin());

CREATE POLICY "Super admins can delete timetable entries"
    ON public.timetable_entries FOR DELETE
    TO authenticated
    USING (public.is_super_admin());

-- 5. admin_profiles: Admins read own profile; super_admins manage all
CREATE POLICY "Admins read own profile or super_admin reads all"
    ON public.admin_profiles FOR SELECT
    TO authenticated
    USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admins insert admin profiles"
    ON public.admin_profiles FOR INSERT
    TO authenticated
    WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins update admin profiles"
    ON public.admin_profiles FOR UPDATE
    TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 6. verification_logs: Active admins can read & append; immutable (no update/delete)
CREATE POLICY "Active admins can read verification logs"
    ON public.verification_logs FOR SELECT
    TO authenticated
    USING (public.is_active_admin());

CREATE POLICY "Active admins can append verification logs"
    ON public.verification_logs FOR INSERT
    TO authenticated
    WITH CHECK (public.is_active_admin() AND admin_id = auth.uid());

-- Storage bucket for archival poster images (private/admin-managed or controlled read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('poster-archives', 'poster-archives', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Active admins can read poster archives"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'poster-archives' AND public.is_active_admin());

CREATE POLICY "Super admins can upload poster archives"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'poster-archives' AND public.is_super_admin());

CREATE POLICY "Super admins can update poster archives"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (bucket_id = 'poster-archives' AND public.is_super_admin())
    WITH CHECK (bucket_id = 'poster-archives' AND public.is_super_admin());
