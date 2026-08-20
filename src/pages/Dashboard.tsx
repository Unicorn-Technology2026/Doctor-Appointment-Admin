import { useEffect, useState } from "react";
import {
  IoMedkitOutline,
  IoPeopleOutline,
  IoCalendarOutline,
  IoTodayOutline,
  IoTimeOutline,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
} from "react-icons/io5";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import AdminLayout from "@/layouts/AdminLayout";
import StatCard from "@/components/StatCard";
import DataTable, { type Column } from "@/components/DataTable";
import StatusBadge from "@/components/StatusBadge";
import {
  fetchDashboardStats,
  fetchAppointmentsTrend,
  fetchStatusDistribution,
  type AppointmentsPerDay,
  type StatusSlice,
} from "@/services/dashboardService";
import { fetchAppointments, type AppointmentRow } from "@/services/appointmentService";
import type { DashboardStats } from "@/types/models";

const STATUS_COLORS: Record<string, string> = {
  completed: "var(--color-success)",
  confirmed: "var(--color-primary)",
  pending: "var(--color-warning)",
  cancelled: "var(--color-danger)",
};

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trend, setTrend] = useState<AppointmentsPerDay[]>([]);
  const [distribution, setDistribution] = useState<StatusSlice[]>([]);
  const [recent, setRecent] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, trendData, distData, recentData] = await Promise.all([
        fetchDashboardStats(),
        fetchAppointmentsTrend(7),
        fetchStatusDistribution(),
        fetchAppointments({ page: 1, pageSize: 5 }),
      ]);
      setStats(statsData);
      setTrend(trendData);
      setDistribution(distData);
      setRecent(recentData.rows);
    } catch (err: any) {
      setError(err?.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const columns: Column<AppointmentRow>[] = [
    { key: "patient", header: "Patient", render: (r) => r.patient_name || "—" },
    { key: "doctor", header: "Doctor", render: (r) => (r.doctor_name ? `Dr. ${r.doctor_name}` : "—") },
    { key: "date", header: "Date", render: (r) => r.appointment_date },
    { key: "time", header: "Time", render: (r) => r.appointment_time },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <AdminLayout title="Dashboard">
      {error && !loading && (
        <div className="mb-4 rounded-[var(--radius-md)] bg-[var(--color-danger-tint)] text-[var(--color-danger)] text-[var(--font-sm)] px-4 py-3">
          {error} — showing whatever data loaded successfully.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Doctors" value={loading ? "—" : stats?.totalDoctors ?? 0} icon={<IoMedkitOutline />} tone="primary" />
        <StatCard title="Total Patients" value={loading ? "—" : stats?.totalPatients ?? 0} icon={<IoPeopleOutline />} tone="secondary" />
        <StatCard title="Today's Appointments" value={loading ? "—" : stats?.todaysAppointments ?? 0} icon={<IoTodayOutline />} tone="success" />
        <StatCard title="Pending Appointments" value={loading ? "—" : stats?.pendingAppointments ?? 0} icon={<IoTimeOutline />} tone="warning" />
        <StatCard title="Total Appointments" value={loading ? "—" : stats?.totalAppointments ?? 0} icon={<IoCalendarOutline />} tone="primary" />
        <StatCard title="Completed" value={loading ? "—" : stats?.completedAppointments ?? 0} icon={<IoCheckmarkCircleOutline />} tone="success" />
        <StatCard title="Cancelled" value={loading ? "—" : stats?.cancelledAppointments ?? 0} icon={<IoCloseCircleOutline />} tone="warning" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <div className="xl:col-span-2 rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-card)]">
          <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Appointments Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trend}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="label" stroke="var(--color-subtext)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-subtext)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }} />
              <Line type="monotone" dataKey="count" name="Appointments" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-card)]">
          <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Appointment Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={distribution} dataKey="count" nameKey="status" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {distribution.map((slice) => (
                  <Cell key={slice.status} fill={STATUS_COLORS[slice.status] ?? "var(--color-subtext)"} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, textTransform: "capitalize" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)]">Recent Appointments</h3>
          <a href="/admin/appointments" className="text-[var(--font-sm)] font-medium text-[var(--color-primary)] hover:underline">
            View all
          </a>
        </div>
        <DataTable
          columns={columns}
          rows={recent}
          rowKey={(r) => r.id}
          loading={loading}
          error={error}
          onRetry={load}
          emptyTitle="No appointments yet"
        />
      </div>
    </AdminLayout>
  );
}
