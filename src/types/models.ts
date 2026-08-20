// These mirror the existing `doctors`, `patients`, `appointments` and
// `doctor_slots` tables already used by the mobile app. No new columns are
// introduced here — this is a read/administer layer on top of the same data.

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Doctor {
  id: string;
  full_name: string | null;
  specialty: string | null;
  qualification: string | null;
  experience_years: number | null;
  license_number: string | null;
  clinic_name: string | null;
  clinic_address: string | null;
  city: string | null;
  consultation_fee: number | null;
  about: string | null;
  photo_url: string | null;
  rating: number | null;
  profile_completed: boolean | null;
  is_active?: boolean | null;
  created_at?: string | null;
}

export interface Patient {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  gender: string | null;
  date_of_birth: string | null;
  photo_url: string | null;
  profile_completed: boolean | null;
  is_active?: boolean | null;
  created_at?: string | null;
}

export interface Appointment {
  id: string;
  doctor_id: string;
  patient_id: string;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  token_number: number | null;
  patient_type: "self" | "family" | null;
  family_member_name: string | null;
  reason_for_visit: string | null;
  patient_name: string | null;
  patient_email: string | null;
  patient_phone: string | null;
  is_paused?: boolean | null;
  created_at?: string | null;
}

export interface DashboardStats {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  todaysAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
}

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
}
