import { useEffect, useState } from "react";
import { IoSearchOutline, IoCloseCircleOutline } from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import Input from "@/components/Input";
import Dropdown from "@/components/Dropdown";
import DataTable, { type Column } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import { fetchAppointments, updateAppointmentStatus, type AppointmentRow } from "@/services/appointmentService";
import type { AppointmentStatus } from "@/types/models";

const PAGE_SIZE = 8;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function Appointments() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAppointments({
        search,
        status: status as AppointmentStatus | "all",
        page,
        pageSize: PAGE_SIZE,
      });
      setRows(res.rows);
      setTotal(res.total);
    } catch (err: any) {
      setError(err?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const cancelAppointment = async (row: AppointmentRow) => {
    setUpdatingId(row.id);
    try {
      await updateAppointmentStatus(row.id, "cancelled");
      await load();
    } catch (err: any) {
      setError(err?.message || "Unable to cancel appointment.");
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: Column<AppointmentRow>[] = [
    { key: "id", header: "ID", render: (r) => <span className="text-[var(--font-xs)] text-[var(--color-subtext)]">{r.id.slice(0, 8)}</span> },
    { key: "patient", header: "Patient", render: (r) => r.patient_name || "—" },
    { key: "doctor", header: "Doctor", render: (r) => (r.doctor_name ? `Dr. ${r.doctor_name}` : "—") },
    { key: "date", header: "Date", render: (r) => r.appointment_date },
    { key: "time", header: "Time", render: (r) => r.appointment_time },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      header: "Actions",
      render: (r) =>
        r.status !== "cancelled" && r.status !== "completed" ? (
          <button
            onClick={() => cancelAppointment(r)}
            disabled={updatingId === r.id}
            className="flex items-center gap-1.5 text-[var(--font-xs)] font-semibold text-[var(--color-danger)] hover:underline disabled:opacity-50"
          >
            <IoCloseCircleOutline size={15} /> Cancel
          </button>
        ) : (
          <span className="text-[var(--font-xs)] text-[var(--color-subtext)]">—</span>
        ),
    },
  ];

  return (
    <AdminLayout title="Appointments">
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="max-w-sm w-full">
          <Input
            placeholder="Search by patient name..."
            icon={<IoSearchOutline size={18} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Dropdown
          value={status}
          options={STATUS_OPTIONS}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
          className="w-full sm:w-48"
        />
      </form>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        error={error}
        onRetry={load}
        emptyTitle="No appointments found"
        emptyDescription="Try adjusting your search or filters."
      />

      {!loading && !error && total > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}
    </AdminLayout>
  );
}
