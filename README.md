# DocBook Admin Dashboard

A separate web admin dashboard for the DocBook doctor-appointment mobile app.
It does **not** modify the mobile app or its database — it connects to the
**same Supabase project** (same auth, same tables).

```
                 Existing Supabase (Auth + Postgres)
                              │
              ┌───────────────┴───────────────┐
              │                               │
     DocBook mobile app (Expo)     DocBook Admin Dashboard (this project)
```

## 1. One-time backend setup

This dashboard needs a small amount of new backend surface on top of your
existing Supabase project — no new database, no duplicated tables.

1. Open your Supabase project's **SQL editor** and run `sql/001_admin_setup.sql`.
   This adds an `admin_users` table, RLS policies letting admins read/manage
   `doctors`, `patients`, `appointments`, `doctor_slots`, and two optional
   `is_active` columns used by the activate/deactivate actions.
2. Create your first admin account (Authentication → Users → Add user),
   e.g. `admin@gmail.com` / a password you choose — **the `Admin@123`
   placeholder from the spec is for local testing only, change it before
   using this anywhere real.**
3. Copy that user's UUID and run in the SQL editor:
   ```sql
   insert into public.admin_users (id, full_name) values ('<uuid>', 'Admin');
   ```

Full details and reasoning are in the comments at the top of the SQL file.

**Why not reuse the mobile app's `user_metadata.role` field for admin
access?** That field can be edited by the signed-in user themselves via
`supabase.auth.updateUser()`, so it isn't a safe place to grant admin
rights. `admin_users` can only be written with the Supabase service role, so
it's a real, backend-enforced authorization boundary — the frontend can't
grant itself access.

## 2. Local setup

```bash
npm install
cp .env.example .env   # fill in the SAME Supabase URL/anon key the mobile app uses
npm run dev
```

Visit `http://localhost:5173/admin/login`.

## 3. Project structure

```
src/
├── components/   Sidebar, Header, StatCard, DataTable, Modal, Button, Input,
│                 Dropdown, Pagination, LoadingState, EmptyState, StatusBadge,
│                 ProtectedRoute
├── layouts/      AdminLayout (sidebar + header shell)
├── pages/        Login, Dashboard, Doctors, Patients, Appointments,
│                 Payments, Reports, Settings
├── services/     authService, dashboardService, doctorService,
│                 patientService, appointmentService — all Supabase calls
│                 live here, never inline in components
├── context/      AuthContext (admin session state)
├── lib/          supabase.ts (client, anon key only)
├── types/        shared models mirroring the existing DB tables
└── theme/        tokens.css — design tokens ported from the mobile app's
                  theme/Colors.ts, FontSizes.ts, Radius.ts, Spacing.ts, Shadows.ts
```

## 4. What's real vs. placeholder right now

- **Dashboard, Doctors, Patients, Appointments, Reports** query the live
  `doctors`, `patients`, `appointments` tables — no mock data.
- **Payments** is an honest placeholder: the existing backend has no
  payments table yet, so this page says so rather than showing fake numbers.
  Once a `payments` table exists, wire it up the same way `appointmentService.ts`
  is wired.
- **Activate/deactivate** (Doctors, Patients) needs the `is_active` columns
  from the SQL migration.

## 5. Security notes

- Only the public anon key is used in this frontend. The Supabase **service
  role key must never be added here** — admin-only access is enforced by
  Postgres RLS policies, not by anything in this codebase.
- Every admin page is behind `ProtectedRoute`, which redirects unauthenticated
  visitors to `/admin/login`. But per the spec, **frontend route protection
  alone isn't security** — the real enforcement is the `admin_users` check +
  RLS policies on the database side, so a non-admin can't read admin data
  even by calling Supabase directly with their own valid session.
