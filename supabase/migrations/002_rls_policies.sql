-- BUS FINDER: Row-Level Security (RLS) & Storage Policies

ALTER TABLE public.schedule_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_directions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bus_operators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bus_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_change_logs ENABLE ROW LEVEL SECURITY;

-- Helper functions for active admin verification
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_users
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
        FROM public.admin_users
        WHERE id = auth.uid()
          AND is_active = TRUE
          AND role = 'super_admin'
    );
$$;

-- 1. schedule_sources: Public read; super_admin may update image_storage_path
CREATE POLICY "Public can read schedule_sources"
    ON public.schedule_sources FOR SELECT
    TO anon, authenticated
    USING (TRUE);

CREATE POLICY "Super admins can update schedule_sources"
    ON public.schedule_sources FOR UPDATE
    TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 2. route_groups: Public read only (fixed to Poster 1 and Poster 2)
CREATE POLICY "Public can read route_groups"
    ON public.route_groups FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- 3. route_directions: Public read only (fixed to 4 permitted directions)
CREATE POLICY "Public can read route_directions"
    ON public.route_directions FOR SELECT
    TO anon, authenticated
    USING (TRUE);

-- 4. bus_operators: Public reads active operators; active admins manage operators
CREATE POLICY "Public can read active bus_operators"
    ON public.bus_operators FOR SELECT
    TO anon
    USING (is_active = TRUE);

CREATE POLICY "Authenticated read active or admin all bus_operators"
    ON public.bus_operators FOR SELECT
    TO authenticated
    USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Active admins can insert bus_operators"
    ON public.bus_operators FOR INSERT
    TO authenticated
    WITH CHECK (public.is_active_admin());

CREATE POLICY "Active admins can update bus_operators"
    ON public.bus_operators FOR UPDATE
    TO authenticated
    USING (public.is_active_admin())
    WITH CHECK (public.is_active_admin());

CREATE POLICY "Super admins can delete bus_operators"
    ON public.bus_operators FOR DELETE
    TO authenticated
    USING (public.is_super_admin());

-- 5. bus_schedules: Public reads active schedules; active admins manage schedules
CREATE POLICY "Public can read active bus_schedules"
    ON public.bus_schedules FOR SELECT
    TO anon
    USING (is_active = TRUE);

CREATE POLICY "Authenticated read active or admin all bus_schedules"
    ON public.bus_schedules FOR SELECT
    TO authenticated
    USING (is_active = TRUE OR public.is_active_admin());

CREATE POLICY "Active admins can insert bus_schedules"
    ON public.bus_schedules FOR INSERT
    TO authenticated
    WITH CHECK (public.is_active_admin());

CREATE POLICY "Active admins can update bus_schedules"
    ON public.bus_schedules FOR UPDATE
    TO authenticated
    USING (public.is_active_admin())
    WITH CHECK (public.is_active_admin());

CREATE POLICY "Super admins can delete bus_schedules"
    ON public.bus_schedules FOR DELETE
    TO authenticated
    USING (public.is_super_admin());

-- 6. admin_users: Admins read own row; super_admin manages all
CREATE POLICY "Admins read own row or super_admin reads all"
    ON public.admin_users FOR SELECT
    TO authenticated
    USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admins insert admin_users"
    ON public.admin_users FOR INSERT
    TO authenticated
    WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins update admin_users"
    ON public.admin_users FOR UPDATE
    TO authenticated
    USING (public.is_super_admin())
    WITH CHECK (public.is_super_admin());

-- 7. schedule_change_logs: Active admins read & append; immutable
CREATE POLICY "Active admins read schedule_change_logs"
    ON public.schedule_change_logs FOR SELECT
    TO authenticated
    USING (public.is_active_admin());

CREATE POLICY "Active admins append schedule_change_logs"
    ON public.schedule_change_logs FOR INSERT
    TO authenticated
    WITH CHECK (public.is_active_admin() AND admin_id = auth.uid());

-- Storage bucket for archival poster images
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
