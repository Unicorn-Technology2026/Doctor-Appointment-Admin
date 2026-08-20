import { useEffect, useState } from "react";
import {
    IoCalendarOutline,
    IoCloseCircleOutline,
    IoMedkitOutline,
    IoPersonAddOutline,
    IoNotificationsOutline,
} from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import LoadingState from "@/components/LoadingState";
import EmptyState from "@/components/EmptyState";
import { fetchRecentActivity, type ActivityItem, type ActivityType } from "@/services/notificationService";

const ICONS: Record<ActivityType, { icon: typeof IoCalendarOutline; tone: string }> = {
    appointment_booked: { icon: IoCalendarOutline, tone: "bg-[var(--color-primary-tint)] text-[var(--color-primary)]" },
    appointment_cancelled: { icon: IoCloseCircleOutline, tone: "bg-[var(--color-danger-tint)] text-[var(--color-danger)]" },
    doctor_joined: { icon: IoMedkitOutline, tone: "bg-[var(--color-secondary-tint)] text-[var(--color-secondary)]" },
    patient_joined: { icon: IoPersonAddOutline, tone: "bg-[var(--color-success-tint)] text-[var(--color-success)]" },
};

function timeAgo(timestamp: string): string {
    const diffMs = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

export default function Notifications() {
    const [items, setItems] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        setError(null);
        try {
            setItems(await fetchRecentActivity(30));
        } catch (err: any) {
            setError(err?.message || "Unable to load notifications.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    return (
        <AdminLayout title="Notifications">
            {loading && <LoadingState label="Loading recent activity..." />}

            {!loading && error && (
                <EmptyState tone="error" title="Unable to load notifications" description={error} actionLabel="Try again" onAction={load} />
            )}

            {!loading && !error && items.length === 0 && (
                <EmptyState icon={<IoNotificationsOutline />} title="No recent activity" description="New bookings, cancellations, and registrations will show up here." />
            )}

            {!loading && !error && items.length > 0 && (
                <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] divide-y divide-[var(--color-border)]">
                    {items.map((item) => {
                        const { icon: Icon, tone } = ICONS[item.type];
                        return (
                            <div key={item.id} className="flex items-start gap-3 px-5 py-4">
                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${tone}`}>
                                    <Icon size={17} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-[var(--font-sm)] font-semibold text-[var(--color-text)]">{item.title}</p>
                                    <p className="text-[var(--font-sm)] text-[var(--color-subtext)] truncate">{item.description}</p>
                                </div>
                                <span className="text-[var(--font-xs)] text-[var(--color-subtext)] shrink-0 whitespace-nowrap">
                                    {timeAgo(item.timestamp)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </AdminLayout>
    );
}