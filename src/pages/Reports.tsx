import { useState } from "react";
import { IoDownloadOutline } from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import Input from "@/components/Input";
import Button from "@/components/Button";
import StatCard from "@/components/StatCard";
import { supabase } from "@/lib/supabase";
import { IoCalendarOutline, IoCheckmarkCircleOutline, IoCloseCircleOutline, IoTimeOutline } from "react-icons/io5";

interface ReportSummary {
  total: number;
  completed: number;
  cancelled: number;
  pending: number;
}

export default function Reports() {
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [dateFrom, setDateFrom] = useState(monthAgo);
  const [dateTo, setDateTo] = useState(today);
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase
        .from("appointments")
        .select("id, appointment_date, status, patient_name, doctors(full_name)")
        .gte("appointment_date", dateFrom)
        .lte("appointment_date", dateTo)
        .order("appointment_date", { ascending: false });

      if (err) throw err;

      const list = data ?? [];
      setRows(list);
      setSummary({
        total: list.length,
        completed: list.filter((r: any) => r.status === "completed").length,
        cancelled: list.filter((r: any) => r.status === "cancelled").length,
        pending: list.filter((r: any) => r.status === "pending" || r.status === "confirmed").length,
      });
    } catch (err: any) {
      setError(err?.message || "Unable to generate report.");
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (rows.length === 0) return;
    const header = "Appointment ID,Date,Patient,Doctor,Status";
    const lines = rows.map(
      (r: any) => `${r.id},${r.appointment_date},"${r.patient_name || ""}","Dr. ${r.doctors?.full_name || ""}",${r.status}`
    );
    const csv = [header, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `appointments_${dateFrom}_to_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout title="Reports">
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5 mb-6">
        <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Appointment Report</h3>
        <div className="flex flex-col sm:flex-row items-end gap-3">
          <Input label="From" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <Input label="To" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          <Button onClick={runReport} loading={loading}>
            Generate
          </Button>
          {rows.length > 0 && (
            <Button variant="secondary" onClick={exportCsv} icon={<IoDownloadOutline size={17} />}>
              Export CSV
            </Button>
          )}
        </div>
        {error && <p className="text-[var(--color-danger)] text-[var(--font-sm)] mt-3">{error}</p>}
      </div>

      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Total Appointments" value={summary.total} icon={<IoCalendarOutline />} tone="primary" />
          <StatCard title="Completed" value={summary.completed} icon={<IoCheckmarkCircleOutline />} tone="success" />
          <StatCard title="Pending / Confirmed" value={summary.pending} icon={<IoTimeOutline />} tone="warning" />
          <StatCard title="Cancelled" value={summary.cancelled} icon={<IoCloseCircleOutline />} tone="warning" />
        </div>
      )}
    </AdminLayout>
  );
}
