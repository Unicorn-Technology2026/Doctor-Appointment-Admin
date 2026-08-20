import { supabase } from "@/lib/supabase";
import type { Doctor } from "@/types/models";

// Mirrors app/doctor/manageslots.tsx's schema: doctor_slots(id, doctor_id,
// slot_date, slot_time, is_booked). No new table needed.

export interface DoctorSlot {
    id: string;
    slot_time: string;
    is_booked: boolean;
}

export async function fetchDoctorsForSchedule(): Promise<Pick<Doctor, "id" | "full_name" | "specialty">[]> {
    const { data, error } = await supabase.from("doctors").select("id, full_name, specialty").order("full_name");
    if (error) throw error;
    return (data as any) ?? [];
}

export async function fetchDoctorSlots(doctorId: string, date: string): Promise<DoctorSlot[]> {
    const { data, error } = await supabase
        .from("doctor_slots")
        .select("id, slot_time, is_booked")
        .eq("doctor_id", doctorId)
        .eq("slot_date", date)
        .order("slot_time", { ascending: true });

    if (error) throw error;
    return (data as DoctorSlot[]) ?? [];
}

export interface DoctorAppointmentOnDate {
    id: string;
    appointment_time: string;
    patient_name: string | null;
    status: string;
    token_number: number | null;
}

export async function fetchDoctorAppointmentsOnDate(doctorId: string, date: string): Promise<DoctorAppointmentOnDate[]> {
    const { data, error } = await supabase
        .from("appointments")
        .select("id, appointment_time, patient_name, status, token_number")
        .eq("doctor_id", doctorId)
        .eq("appointment_date", date)
        .order("appointment_time", { ascending: true });

    if (error) throw error;
    return (data as DoctorAppointmentOnDate[]) ?? [];
}