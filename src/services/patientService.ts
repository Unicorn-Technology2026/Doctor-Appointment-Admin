import { supabase } from "@/lib/supabase";
import type { Patient } from "@/types/models";

export interface PatientFilters {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PatientPage {
  rows: Patient[];
  total: number;
}

export async function fetchPatients(filters: PatientFilters = {}): Promise<PatientPage> {
  const { search, page = 1, pageSize = 10 } = filters;

  let query = supabase.from("patients").select("*", { count: "exact" }).order("full_name");

  if (search) query = query.ilike("full_name", `%${search}%`);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return { rows: (data as Patient[]) ?? [], total: count ?? 0 };
}

export async function fetchPatientAppointmentHistory(patientId: string) {
  const { data, error } = await supabase
    .from("appointments")
    .select("*, doctors(full_name, specialty)")
    .eq("patient_id", patientId)
    .order("appointment_date", { ascending: false });

  if (error) throw error;
  return data ?? [];
}

/**
 * Requires an `is_active` column on `patients` — see /sql/001_admin_setup.sql.
 */
export async function setPatientActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from("patients").update({ is_active: isActive }).eq("id", id);
  if (error) throw error;
}
