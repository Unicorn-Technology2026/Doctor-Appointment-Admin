import { supabase } from "@/lib/supabase";
import type { Doctor } from "@/types/models";

export interface DoctorFilters {
  search?: string;
  specialty?: string;
  page?: number;
  pageSize?: number;
}

export interface DoctorPage {
  rows: Doctor[];
  total: number;
}

export async function fetchDoctors(filters: DoctorFilters = {}): Promise<DoctorPage> {
  const { search, specialty, page = 1, pageSize = 10 } = filters;

  let query = supabase.from("doctors").select("*", { count: "exact" }).order("full_name");

  if (search) query = query.ilike("full_name", `%${search}%`);
  if (specialty && specialty !== "all") query = query.eq("specialty", specialty);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return { rows: (data as Doctor[]) ?? [], total: count ?? 0 };
}

export async function fetchDoctorById(id: string): Promise<Doctor | null> {
  const { data, error } = await supabase.from("doctors").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Doctor | null;
}

/**
 * Toggling a doctor active/inactive requires an `is_active` column on the
 * `doctors` table. If that column doesn't exist yet in your Supabase
 * project, add it first — see /sql/001_admin_setup.sql.
 */
export async function setDoctorActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from("doctors").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}
