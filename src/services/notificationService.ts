import { supabase } from "@/lib/supabase";

// There's no notifications table in the existing backend (the mobile app's
// bell icon is decorative — see app/patient/home.tsx). Rather than invent a
// fake notification system, this builds a real activity feed out of recent
// rows already in `appointments`, `doctors`, and `patients`, using each
// table's `created_at` timestamp.
//
// NOTE: this assumes `created_at` exists on all three tables (the default
// Supabase adds to every new table). If any of them don't have it yet, run
// sql/002_optional_columns.sql, which adds it without touching existing data.

export type ActivityType = "appointment_booked" | "appointment_cancelled" | "doctor_joined" | "patient_joined";

export interface ActivityItem {
    id: string;
    type: ActivityType;
    title: string;
    description: string;
    timestamp: string;
}

export async function fetchRecentActivity(limit = 20): Promise<ActivityItem[]> {
    const [appointments, doctors, patients] = await Promise.all([
        supabase
            .from("appointments")
            .select("id, patient_name, status, created_at, doctors(full_name)")
            .order("created_at", { ascending: false })
            .limit(limit),
        supabase.from("doctors").select("id, full_name, specialty, created_at").order("created_at", { ascending: false }).limit(limit),
        supabase.from("patients").select("id, full_name, created_at").order("created_at", { ascending: false }).limit(limit),
    ]);

    if (appointments.error) throw appointments.error;
    if (doctors.error) throw doctors.error;
    if (patients.error) throw patients.error;

    const items: ActivityItem[] = [];

    for (const a of (appointments.data ?? []) as any[]) {
        if (!a.created_at) continue;
        const doctorName = a.doctors?.full_name ?? "a doctor";
        items.push({
            id: `appt-${a.id}`,
            type: a.status === "cancelled" ? "appointment_cancelled" : "appointment_booked",
            title: a.status === "cancelled" ? "Appointment cancelled" : "New appointment booked",
            description: `${a.patient_name ?? "A patient"} with Dr. ${doctorName}`,
            timestamp: a.created_at,
        });
    }

    for (const d of (doctors.data ?? []) as any[]) {
        if (!d.created_at) continue;
        items.push({
            id: `doc-${d.id}`,
            type: "doctor_joined",
            title: "New doctor registered",
            description: `Dr. ${d.full_name ?? "Unnamed"}${d.specialty ? ` · ${d.specialty}` : ""}`,
            timestamp: d.created_at,
        });
    }

    for (const p of (patients.data ?? []) as any[]) {
        if (!p.created_at) continue;
        items.push({
            id: `pat-${p.id}`,
            type: "patient_joined",
            title: "New patient registered",
            description: p.full_name ?? "Unnamed patient",
            timestamp: p.created_at,
        });
    }

    return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, limit);
}