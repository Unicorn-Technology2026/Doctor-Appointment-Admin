import { createClient } from "@supabase/supabase-js";

// This admin dashboard talks to the exact same Supabase project (database +
// auth) as the DocBook mobile app. It does NOT stand up a separate backend
// or database — see /sql/001_admin_setup.sql for the small amount of new
// backend surface (one table + RLS policies) this dashboard needs.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase env vars. Copy .env.example to .env and fill in " +
      "VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (same project the mobile app uses)."
  );
}

// Only ever use the public anon key here. The service role key must never
// ship in frontend code — admin-only data access is enforced by Postgres
// RLS policies (see the SQL migration), not by this client.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: "docbook-admin-auth",
  },
});
