import { supabase } from "@/lib/supabase";
import type { AdminProfile } from "@/types/models";

export class NotAnAdminError extends Error {
  constructor() {
    super("This account does not have admin access.");
    this.name = "NotAnAdminError";
  }
}

/**
 * Confirms the currently signed-in user is a row in `admin_users`.
 *
 * Deliberately does NOT read `user.user_metadata.role` — that field is the
 * one the mobile app lets a signed-in user edit about themselves
 * (`supabase.auth.updateUser`), so it must never be trusted for admin
 * authorization. `admin_users` can only be written by the Supabase service
 * role (e.g. from the SQL editor / a trusted backend), never from this
 * frontend, so membership in it is a real authorization signal enforced by
 * Postgres RLS, not just a client-side check.
 */
async function fetchAdminProfile(userId: string, email: string): Promise<AdminProfile | null> {
  const { data, error } = await supabase
    .from("admin_users")
    .select("id, full_name")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;

  return { id: userId, email, full_name: data.full_name ?? null };
}

export async function loginAdmin(email: string, password: string): Promise<AdminProfile> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    throw new Error(error?.message || "Login failed. Please try again.");
  }

  const admin = await fetchAdminProfile(data.user.id, data.user.email ?? email);

  if (!admin) {
    // Signed in successfully but this account isn't an admin — don't leave
    // an authenticated non-admin session sitting around.
    await supabase.auth.signOut();
    throw new NotAnAdminError();
  }

  return admin;
}

export async function logoutAdmin(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getCurrentAdmin(): Promise<AdminProfile | null> {
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user || !user.email) return null;

  return fetchAdminProfile(user.id, user.email);
}
