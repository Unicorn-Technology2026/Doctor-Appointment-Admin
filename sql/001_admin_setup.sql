-- =============================================================================
-- DocBook Admin Dashboard — minimal backend additions
-- Run this once in your Supabase project's SQL editor (the SAME project the
-- mobile app already uses). This does NOT create a new database or duplicate
-- any existing tables — it only adds:
--   1. An `admin_users` table to say *who* is an admin.
--   2. RLS policies that let admins read/manage the existing
--      doctors / patients / appointments / doctor_slots tables.
--   3. Two optional `is_active` columns used by the "activate/deactivate"
--      actions on the Doctors and Patients pages (skip this part if you
--      don't want that feature yet).
--
-- Why not just reuse `user_metadata.role` like the mobile app does?
-- `user_metadata` can be edited by the signed-in user themselves via
-- `supabase.auth.updateUser()`, so it must never be trusted to grant admin
-- access. `admin_users` can only be written with the service role (e.g. from
-- this SQL editor, or your own trusted backend later) — never from the
-- admin frontend — so it's a real, enforced authorization boundary.
-- =============================================================================

-- 1. Table of admins ----------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- An admin can read their own row (used to confirm admin status after login).
-- No INSERT/UPDATE/DELETE policy is defined here on purpose: rows in this
-- table should only ever be added by you, from the SQL editor or Table
-- Editor, with the service role — never from the frontend.
drop policy if exists "admins can read own row" on public.admin_users;
create policy "admins can read own row"
  on public.admin_users for select
  using (auth.uid() = id);

-- Helper used by the policies below.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admin_users where id = auth.uid()
  );
$$;

-- 2. Let admins read & manage the existing tables -----------------------------
-- These ADD policies alongside whatever policies already exist for patients/
-- doctors managing their own rows — they don't replace or remove anything.

drop policy if exists "admins can read all doctors" on public.doctors;
create policy "admins can read all doctors" on public.doctors
  for select using (public.is_admin());

drop policy if exists "admins can update doctors" on public.doctors;
create policy "admins can update doctors" on public.doctors
  for update using (public.is_admin());

drop policy if exists "admins can read all patients" on public.patients;
create policy "admins can read all patients" on public.patients
  for select using (public.is_admin());

drop policy if exists "admins can update patients" on public.patients;
create policy "admins can update patients" on public.patients
  for update using (public.is_admin());

drop policy if exists "admins can read all appointments" on public.appointments;
create policy "admins can read all appointments" on public.appointments
  for select using (public.is_admin());

drop policy if exists "admins can update appointments" on public.appointments;
create policy "admins can update appointments" on public.appointments
  for update using (public.is_admin());

drop policy if exists "admins can read all doctor_slots" on public.doctor_slots;
create policy "admins can read all doctor_slots" on public.doctor_slots
  for select using (public.is_admin());

-- 3. Optional: activate/deactivate support ------------------------------------
alter table public.doctors add column if not exists is_active boolean not null default true;
alter table public.patients add column if not exists is_active boolean not null default true;

-- =============================================================================
-- After running this, create your first admin from the SQL editor:
--
--   1. Create the auth user (Authentication -> Users -> Add user) with the
--      email/password you want to use, e.g. admin@gmail.com / Admin@123
--      (change this password before going to production).
--   2. Copy that user's UUID, then run:
--
--      insert into public.admin_users (id, full_name)
--      values ('<paste-user-uuid-here>', 'Admin');
--
-- Only rows inserted this way can log into the admin dashboard.
-- =============================================================================
