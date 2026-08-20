import { useEffect, useState } from "react";
import { IoCalendarOutline } from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import Dropdown from "@/components/Dropdown";
import Input from "@/components/Input";
import LoadingState from "@/components/LoadingState";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import {
    fetchDoctorsForSchedule,
    fetchDoctorSlots,
    fetchDoctorAppointmentsOnDate,
    type DoctorSlot,
    type DoctorAppointmentOnDate,
} from "@/services/doctorScheduleService";
import type { Doctor } from "@/types/models";

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}

export default function DoctorSchedule() {
    const [doctors, setDoctors] = useState<Pick<Doctor, "id" | "full_name" | "specialty">[]>([]);
    const [doctorId, setDoctorId] = useState("");
    const [date, setDate] = useState(todayISO());
    const [slots, setSlots] = useState<DoctorSlot[]>([]);
    const [appointments, setAppointments] = useState<DoctorAppointmentOnDate[]>([]);
    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            setLoadingDoctors(true);
            try {
                const list = await fetchDoctorsForSchedule();
                setDoctors(list);
                if (list.length > 0) setDoctorId(list[0].id);
            } catch (err: any) {
                setError(err?.message || "Unable to load doctors.");
            } finally {
                setLoadingDoctors(false);
            }
        })();
    }, []);

    const load = async () => {
        if (!doctorId) return;
        setLoading(true);
        setError(null);
        try {
            const [slotData, apptData] = await Promise.all([
                fetchDoctorSlots(doctorId, date),
                fetchDoctorAppointmentsOnDate(doctorId, date),
            ]);
            setSlots(slotData);
            setAppointments(apptData);
        } catch (err: any) {
            setError(err?.message || "Unable to load schedule.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [doctorId, date]);

    const doctorOptions = doctors.map((d) => ({ value: d.id, label: d.full_name || "Unnamed" }));

    return (
        <AdminLayout title="Doctor Schedule">
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
                <Dropdown
                    label="Doctor"
                    value={doctorId}
                    options={doctorOptions.length > 0 ? doctorOptions : [{ value: "", label: "No doctors found" }]}
                    onChange={setDoctorId}
                    className="w-full sm:w-64"
                />
                <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full sm:w-48" />
            </div>

            {loadingDoctors ? (
                <LoadingState label="Loading doctors..." />
            ) : doctors.length === 0 ? (
                <EmptyState icon={<IoCalendarOutline />} title="No doctors found" description="Add a doctor first to manage their schedule." />
            ) : loading ? (
                <LoadingState label="Loading schedule..." />
            ) : error ? (
                <EmptyState tone="error" title="Unable to load schedule" description={error} actionLabel="Try again" onAction={load} />
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5">
                        <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Available Slots</h3>
                        {slots.length === 0 ? (
                            <p className="text-[var(--font-sm)] text-[var(--color-subtext)]">No slots opened for this date.</p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {slots.map((s) => (
                                    <span
                                        key={s.id}
                                        className={`rounded-[var(--radius-md)] px-3 py-2 text-[var(--font-sm)] font-medium ${s.is_booked
                                                ? "bg-[var(--color-danger-tint)] text-[var(--color-danger)]"
                                                : "bg-[var(--color-success-tint)] text-[var(--color-success)]"
                                            }`}
                                    >
                                        {s.slot_time} {s.is_booked ? "· Booked" : "· Open"}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5">
                        <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Appointments on this date</h3>
                        {appointments.length === 0 ? (
                            <p className="text-[var(--font-sm)] text-[var(--color-subtext)]">No appointments booked for this date.</p>
                        ) : (
                            <ul className="divide-y divide-[var(--color-border)]">
                                {appointments.map((a) => (
                                    <li key={a.id} className="flex items-center justify-between py-2.5 text-[var(--font-sm)]">
                                        <div>
                                            <p className="font-medium text-[var(--color-text)]">{a.patient_name || "Patient"}</p>
                                            <p className="text-[var(--font-xs)] text-[var(--color-subtext)]">
                                                {a.appointment_time}
                                                {a.token_number != null && ` · Token #${a.token_number}`}
                                            </p>
                                        </div>
                                        <StatusBadge status={a.status} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}