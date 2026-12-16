# BUS FINDER — Supabase Setup Guide

## Migrations
Run the SQL files in `supabase/migrations/` in order inside the Supabase SQL Editor (or via `supabase db push`):

1. `001_initial_schema.sql` — Creates `posters`, `locations`, `routes`, `timetable_entries`, `admin_profiles`, and `verification_logs` with strict `CHECK` constraints so only Poster 1 (`2022-06-01`), Poster 2 (date unknown), the three poster locations, and the four documented directions can exist.
2. `002_rls_policies.sql` — Enables Row-Level Security across all tables and sets up the private `poster-archives` Storage bucket.
3. `003_seed_posters_and_routes.sql` — Seeds the immutable poster metadata, locations, and 4 routes (**zero** fabricated bus entries).

## Provisioning the First Super Admin
1. In **Supabase Dashboard → Authentication → Users**, invite or create your admin user (disable public signups in Auth settings).
2. Insert a matching row in `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', 'admin@example.com', 'Primary Admin', 'super_admin', TRUE);
   ```

## Uploading Poster 1 & Poster 2 Scans
1. Sign in at `/admin/login`.
2. Open the Poster Archive / Verification Queue or upload the scans to the `poster-archives` bucket (`poster_1/...`, `poster_2/...`) and set `posters.image_storage_path`.
3. Transcribe each visible row verbatim into `timetable_entries` (marking any smudged or ambiguous rows as `verification_status = 'unclear'` with both `unclear_reason_en` and `unclear_reason_ml`).
