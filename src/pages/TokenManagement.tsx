import { useEffect, useState } from "react";
import { IoTicketOutline, IoCheckmarkCircleOutline, IoPauseCircleOutline, IoPlayCircleOutline } from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import Input from "@/components/Input";
import LoadingState from "@/components/LoadingState";
import EmptyState from "@/components/EmptyState";
import {
    fetchTokenQueues,
    completeToken,
    togglePauseToken,
    type DoctorTokenQueue,
} from "@/services/tokenService";

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}

export default function TokenManagement() {
    const [date, setDate] = useState(todayISO());
    const [queues, setQueues] = useState<DoctorTokenQueue[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            setQueues(await fetchTokenQueues(date));
        } catch (err: any) {
            setError(err?.message || "Unable to load token queues.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [date]);

    const handleComplete = async (appointmentId: string) => {
        setBusyId(appointmentId);
        try {
            await completeToken(appointmentId);
            await load();
        } catch (err: any) {
            setError(err?.message || "Unable to update token.");
        } finally {
            setBusyId(null);
        }
    };

    const handleTogglePause = async (appointmentId: string, isPaused: boolean) => {
        setBusyId(appointmentId);
        try {
            await togglePauseToken(appointmentId, !isPaused);
            await load();
        } catch (err: any) {
            setError(err?.message || "Unable to update token.");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <AdminLayout title="Token Management">
            <div className="mb-5 max-w-xs">
                <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            {loading && <LoadingState label="Loading token queues..." />}

            {!loading && error && (
                <EmptyState tone="error" title="Unable to load token queues" description={error} actionLabel="Try again" onAction={load} />
            )}

            {!loading && !error && queues.length === 0 && (
                <EmptyState icon={<IoTicketOutline />} title="No active tokens" description="No confirmed appointments with tokens for this date." />
            )}

            {!loading && !error && queues.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {queues.map((queue) => (
                        <div
                            key={queue.doctorId}
                            className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] overflow-hidden"
                        >
                            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border)]">
                                <div>
                                    <p className="font-semibold text-[var(--color-text)]">Dr. {queue.doctorName}</p>
                                    <p className="text-[var(--font-xs)] text-[var(--color-subtext)]">{queue.specialty || "—"}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[var(--font-xs)] text-[var(--color-subtext)]">Now Serving</p>
                                    <p className="text-[var(--font-xxl)] font-bold text-[var(--color-primary)] leading-tight">
                                        {queue.nowServing ?? "—"}
                                    </p>
                                </div>
                            </div>

                            <ul className="divide-y divide-[var(--color-border)] max-h-72 overflow-y-auto">
                                {queue.entries.map((entry: any) => (
                                    <li key={entry.appointmentId} className="flex items-center justify-between gap-3 px-5 py-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold text-[var(--font-sm)] ${entry.tokenNumber === queue.nowServing
                                                        ? "bg-[var(--color-primary)] text-white"
                                                        : "bg-[var(--color-background)] text-[var(--color-text)]"
                                                    }`}
                                            >
                                                {entry.tokenNumber}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[var(--font-sm)] font-medium text-[var(--color-text)] truncate">
                                                    {entry.patientName || "Patient"}
                                                </p>
                                                <p className="text-[var(--font-xs)] text-[var(--color-subtext)]">
                                                    {entry.appointmentTime} {entry.isPaused && "· Paused"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                onClick={() => handleTogglePause(entry.appointmentId, entry.isPaused)}
                                                disabled={busyId === entry.appointmentId}
                                                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-warning)] hover:bg-[var(--color-warning-tint)] disabled:opacity-50"
                                                aria-label={entry.isPaused ? "Resume token" : "Pause token"}
                                            >
                                                {entry.isPaused ? <IoPlayCircleOutline size={18} /> : <IoPauseCircleOutline size={18} />}
                                            </button>
                                            <button
                                                onClick={() => handleComplete(entry.appointmentId)}
                                                disabled={busyId === entry.appointmentId}
                                                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-success)] hover:bg-[var(--color-success-tint)] disabled:opacity-50"
                                                aria-label="Mark completed"
                                            >
                                                <IoCheckmarkCircleOutline size={18} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}