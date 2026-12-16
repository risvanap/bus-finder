# BUS FINDER — Supabase Setup Guide

## Migrations
Run the SQL files in `supabase/migrations/` in order inside the Supabase SQL Editor (or via `supabase db push`):

1. `001_initial_schema.sql` — Creates `schedule_sources`, `route_groups`, `route_directions`, `bus_operators`, `bus_schedules`, `admin_users`, and `schedule_change_logs` with strict `CHECK` constraints locking sources to Poster 1 (`2022-06-01`) & Poster 2 (date unknown) and locking directions to the 4 permitted directions.
2. `002_rls_policies.sql` — Enables Row-Level Security across all 7 tables and configures the private `poster-archives` Storage bucket.
3. `003_seed_posters_and_routes.sql` — Seeds immutable source poster metadata, route groups, and the 4 permitted directions.
4. `004_seed_poster_data.sql` — Seeds the 21 bus operators and 106 bus schedules transcribed verbatim from the uploaded Poster 1 (`01/06/2022`) and Poster 2 scans.

## Provisioning the First Super Admin
1. In **Supabase Dashboard → Authentication → Users**, invite or create your admin user (disable public signups in Auth settings).
2. Insert a matching row in `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (id, email, full_name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', 'admin@example.com', 'Primary Admin', 'super_admin', TRUE);
   ```

## Uploading Poster 1 & Poster 2 Scans & Transcribing
1. Sign in at `/admin/login`.
2. Upload Poster 1 and Poster 2 scans from the Admin Dashboard (`poster-archives` bucket).
3. Add bus names in **Manage Bus Names** (`/admin/buses`) and transcribe poster rows verbatim in **Manage Schedules** (`/admin/entries`), marking any ambiguous or smudged rows as `unclear` with bilingual verification notes.
