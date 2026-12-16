# BUS FINDER

Bilingual (**Malayalam** and **English**) local bus timetable PWA built strictly from two user-supplied source posters:

- **Poster 1** (Publication date: `01/06/2022`): **Kayattam to Wandoor**, **Kayattam to Pookkottupadam**
- **Poster 2** (Publication date: **Unknown / not stated**): **Wandoor to Palamadam**, **Palamadam to Wandoor**

## Technology Stack
- **Frontend**: Angular 20, Ionic 8, Tailwind CSS, TypeScript, `@angular/service-worker` (PWA)
- **Backend / Auth**: Supabase (PostgreSQL + Row-Level Security + Supabase Auth + Storage)
- **Deployment**: GitHub + Vercel

## Project Folder Structure
```text
├── .env.example
├── angular.json
├── ngsw-config.json
├── package.json
├── vercel.json
├── public/
│   ├── favicon.ico
│   ├── manifest.webmanifest
│   └── icons/ (icon-192.png, icon-512.png)
├── scripts/
│   └── generate-env.mjs
├── supabase/
│   ├── README.md
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_rls_policies.sql
│       └── 003_seed_posters_and_routes.sql
└── src/
    ├── index.html
    ├── styles.css
    ├── environments/
    │   ├── environment.ts
    │   └── environment.generated.ts
    └── app/
        ├── app.config.ts
        ├── app.routes.ts
        ├── core/
        │   ├── guards/admin-auth.guard.ts
        │   ├── i18n/translations.ts
        │   ├── models/timetable.models.ts
        │   └── services/
        │       ├── language.service.ts
        │       ├── supabase.service.ts
        │       └── whatsapp-share.service.ts
        ├── shared/components/
        │   ├── bus-detail-modal.component.ts
        │   ├── historical-banner.component.ts
        │   ├── mobile-nav.component.ts
        │   ├── page-header.component.ts
        │   └── verification-badge.component.ts
        └── features/
            ├── public/
            │   ├── home.page.ts
            │   ├── route-timetable.page.ts
            │   ├── posters-archive.page.ts
            │   └── about.page.ts
            └── admin/
                ├── admin-login.page.ts
                ├── admin-subnav.component.ts
                ├── admin-dashboard.page.ts
                ├── verification-queue.page.ts
                ├── entries-management.page.ts
                ├── bus-operators.page.ts
                └── audit-log.page.ts
```

## Database Tables (Supabase PostgreSQL)
1. `schedule_sources` — Source Poster 1 (`2022-06-01`) and Poster 2 (`NULL` / unknown date)
2. `route_groups` — Poster 1 group and Poster 2 group
3. `route_directions` — Fixed to the 4 permitted directions
4. `bus_operators` — Managed bus names (EN/ML + verbatim poster name)
5. `bus_schedules` — Timetable schedules with `verification_status` and `is_active`
6. `admin_users` — Authorized admin profiles linked to `auth.users`
7. `schedule_change_logs` — Append-only modification history

## Installation & Local Development
```bash
npm install
# Configure Supabase public anon credentials (see .env.example)
$env:NG_APP_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
$env:NG_APP_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
npm start
```

## Running Tests & Production Build
```bash
npm run build
npx ng test --watch=false --browsers=ChromeHeadless
```

## Vercel Deployment Instructions
1. Apply the three SQL migrations in `supabase/migrations/` in order inside your Supabase project.
2. Create an Admin user in Supabase Auth and register them in `public.admin_users`.
3. Push the repository to GitHub and import it into Vercel.
4. Add `NG_APP_SUPABASE_URL` and `NG_APP_SUPABASE_ANON_KEY` in Vercel Project Environment Variables (never add `SUPABASE_SERVICE_ROLE_KEY`).
5. Deploy (`vercel.json` handles `dist/bus-finder/browser`, PWA static assets, SPA rewrites, and CSP/security headers).
