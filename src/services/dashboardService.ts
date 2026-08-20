import { supabase } from "@/lib/supabase";
import type { DashboardStats } from "@/types/models";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

async function countRows(table: string, filters?: (q: any) => any): Promise<number> {
  let query = supabase.from(table).select("id", { count: "exact", head: true });
  if (filters) query = filters(query);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const today = todayISO();

  const [
    totalDoctors,
    totalPatients,
    totalAppointments,
    todaysAppointments,
    pendingAppointments,
    completedAppointments,
    cancelledAppointments,
  ] = await Promise.all([
    countRows("doctors"),
    countRows("patients"),
    countRows("appointments"),
    countRows("appointments", (q) => q.eq("appointment_date", today)),
    countRows("appointments", (q) => q.in("status", ["pending", "confirmed"])),
    countRows("appointments", (q) => q.eq("status", "completed")),
    countRows("appointments", (q) => q.eq("status", "cancelled")),
  ]);

  return {
    totalDoctors,
    totalPatients,
    totalAppointments,
    todaysAppointments,
    pendingAppointments,
    completedAppointments,
    cancelledAppointments,
  };
}

export interface AppointmentsPerDay {
  date: string;
  label: string;
  count: number;
}

/** Appointment volume for the last `days` days, for the trend chart. */
export async function fetchAppointmentsTrend(days = 7): Promise<AppointmentsPerDay[]> {
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  const startISO = start.toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from("appointments")
    .select("appointment_date")
    .gte("appointment_date", startISO);

  if (error) throw error;

  const counts = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    counts.set(d.toISOString().slice(0, 10), 0);
  }

  for (const row of data ?? []) {
    if (counts.has(row.appointment_date)) {
      counts.set(row.appointment_date, (counts.get(row.appointment_date) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries()).map(([date, count]) => ({
    date,
    label: new Date(date + "T00:00:00").toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
    }),
    count,
  }));
}

export interface StatusSlice {
  status: string;
  count: number;
}

export async function fetchStatusDistribution(): Promise<StatusSlice[]> {
  const { data, error } = await supabase.from("appointments").select("status");
  if (error) throw error;

  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    counts.set(row.status, (counts.get(row.status) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([status, count]) => ({ status, count }));
}
