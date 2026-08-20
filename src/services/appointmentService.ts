import { supabase } from "@/lib/supabase";
import type { Appointment, AppointmentStatus } from "@/types/models";

export interface AppointmentRow extends Appointment {
  doctor_name: string | null;
}

export interface AppointmentFilters {
  status?: AppointmentStatus | "all";
  doctorId?: string;
  patientId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface AppointmentPage {
  rows: AppointmentRow[];
  total: number;
}

export async function fetchAppointments(filters: AppointmentFilters = {}): Promise<AppointmentPage> {
  const { status, doctorId, patientId, dateFrom, dateTo, search, page = 1, pageSize = 10 } = filters;

  let query = supabase
    .from("appointments")
    .select("*, doctors(full_name)", { count: "exact" })
    .order("appointment_date", { ascending: false })
    .order("appointment_time", { ascending: false });

  if (status && status !== "all") query = query.eq("status", status);
  if (doctorId) query = query.eq("doctor_id", doctorId);
  if (patientId) query = query.eq("patient_id", patientId);
  if (dateFrom) query = query.gte("appointment_date", dateFrom);
  if (dateTo) query = query.lte("appointment_date", dateTo);
  if (search) query = query.ilike("patient_name", `%${search}%`);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  const rows: AppointmentRow[] = (data ?? []).map((row: any) => ({
    ...row,
    doctor_name: row.doctors?.full_name ?? null,
  }));

  return { rows, total: count ?? 0 };
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<void> {
  const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
  if (error) throw error;
}
