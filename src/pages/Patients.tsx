import { useEffect, useState } from "react";
import { IoSearchOutline, IoEyeOutline } from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import Input from "@/components/Input";
import DataTable, { type Column } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";
import { fetchPatients, fetchPatientAppointmentHistory } from "@/services/patientService";
import type { Patient } from "@/types/models";

const PAGE_SIZE = 8;

export default function Patients() {
  const [rows, setRows] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPatients({ search, page, pageSize: PAGE_SIZE });
      setRows(res.rows);
      setTotal(res.total);
    } catch (err: any) {
      setError(err?.message || "Unable to load patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const openPatient = async (patient: Patient) => {
    setSelected(patient);
    setHistoryLoading(true);
    try {
      const data = await fetchPatientAppointmentHistory(patient.id);
      setHistory(data);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const columns: Column<Patient>[] = [
    {
      key: "name",
      header: "Patient",
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-secondary-tint)] text-[var(--color-secondary)] font-bold text-[var(--font-xs)] shrink-0">
            {(p.full_name || "P").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-[var(--color-text)]">{p.full_name || "Unnamed"}</p>
            <p className="text-[var(--font-xs)] text-[var(--color-subtext)]">{p.email || "—"}</p>
          </div>
        </div>
      ),
    },
    { key: "phone", header: "Phone", render: (p) => p.phone || "—" },
    { key: "gender", header: "Gender", render: (p) => p.gender || "—" },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.is_active === false ? "inactive" : "active"} /> },
    {
      key: "actions",
      header: "Actions",
      render: (p) => (
        <button
          onClick={() => openPatient(p)}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-subtext)] hover:bg-[var(--color-background)]"
          aria-label="View patient"
        >
          <IoEyeOutline size={17} />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout title="Patients">
      <form onSubmit={handleSearchSubmit} className="mb-4 max-w-sm">
        <Input
          placeholder="Search patients by name..."
          icon={<IoSearchOutline size={18} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(p) => p.id}
        loading={loading}
        error={error}
        onRetry={load}
        emptyTitle="No patients found"
        emptyDescription={search ? "Try a different search term." : "No patients have registered yet."}
      />

      {!loading && !error && total > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.full_name || "Patient details"}>
        {selected && (
          <div className="flex flex-col gap-4 text-[var(--font-sm)]">
            <div className="flex flex-col gap-2">
              <Detail label="Email" value={selected.email} />
              <Detail label="Phone" value={selected.phone} />
              <Detail label="Gender" value={selected.gender} />
              <Detail label="Date of birth" value={selected.date_of_birth} />
            </div>
            <div>
              <p className="font-semibold text-[var(--color-text)] mb-2">Appointment history</p>
              {historyLoading ? (
                <p className="text-[var(--color-subtext)]">Loading...</p>
              ) : history.length === 0 ? (
                <p className="text-[var(--color-subtext)]">No appointments yet.</p>
              ) : (
                <ul className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                  {history.map((h) => (
                    <li key={h.id} className="flex items-center justify-between border-b border-[var(--color-border)] pb-2 last:border-0">
                      <span>
                        Dr. {h.doctors?.full_name || "—"} · {h.appointment_date}
                      </span>
                      <StatusBadge status={h.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}

function Detail({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[var(--color-border)] pb-2 last:border-0">
      <span className="text-[var(--color-subtext)]">{label}</span>
      <span className="text-[var(--color-text)] font-medium text-right">{value || "—"}</span>
    </div>
  );
}
