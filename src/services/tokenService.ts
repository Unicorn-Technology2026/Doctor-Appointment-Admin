import { supabase } from "@/lib/supabase";

// Mirrors the queue logic already used in the mobile app's
// app/patient/token.tsx: "now serving" = lowest confirmed token_number for
// a doctor+date, "people ahead" = confirmed tokens below a given number.
// No new table is needed — this reads straight from `appointments`.

export interface TokenQueueEntry {
    appointmentId: string;
    patientName: string | null;
    tokenNumber: number;
    isPaused: boolean;
    appointmentTime: string;
}

export interface DoctorTokenQueue {
    doctorId: string;
    doctorName: string;
    specialty: string | null;
    date: string;
    nowServing: number | null;
    totalWaiting: number;
    entries: TokenQueueEntry[];
}

export async function fetchTokenQueues(date: string): Promise<DoctorTokenQueue[]> {
    const { data, error } = await supabase
        .from("appointments")
        .select("id, doctor_id, patient_name, token_number, is_paused, appointment_time, doctors(full_name, specialty)")
        .eq("appointment_date", date)
        .eq("status", "confirmed")
        .not("token_number", "is", null)
        .order("token_number", { ascending: true });

    if (error) throw error;

    const byDoctor = new Map<string, DoctorTokenQueue>();

    for (const row of (data ?? []) as any[]) {
        const doctorId = row.doctor_id as string;
        if (!byDoctor.has(doctorId)) {
            byDoctor.set(doctorId, {
                doctorId,
                doctorName: row.doctors?.full_name ?? "Unknown doctor",
                specialty: row.doctors?.specialty ?? null,
                date,
                nowServing: null,
                totalWaiting: 0,
                entries: [],
            });
        }
        const queue = byDoctor.get(doctorId)!;
        queue.entries.push({
            appointmentId: row.id,
            patientName: row.patient_name,
            tokenNumber: row.token_number,
            isPaused: !!row.is_paused,
            appointmentTime: row.appointment_time,
        });
    }

    for (const queue of byDoctor.values()) {
        queue.entries.sort((a, b) => a.tokenNumber - b.tokenNumber);
        queue.totalWaiting = queue.entries.length;
        queue.nowServing = queue.entries[0]?.tokenNumber ?? null;
    }

    return Array.from(byDoctor.values()).sort((a, b) => a.doctorName.localeCompare(b.doctorName));
}

/** Marks a token's appointment completed, advancing "now serving" to the next token. */
export async function completeToken(appointmentId: string): Promise<void> {
    const { error } = await supabase.from("appointments").update({ status: "completed" }).eq("id", appointmentId);
    if (error) throw error;
}

export async function togglePauseToken(appointmentId: string, isPaused: boolean): Promise<void> {
    const { error } = await supabase.from("appointments").update({ is_paused: isPaused }).eq("id", appointmentId);
    if (error) throw error;
}