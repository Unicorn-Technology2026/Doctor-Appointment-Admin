import { useEffect, useState } from "react";
import { IoSearchOutline, IoEyeOutline, IoBanOutline, IoCheckmarkCircleOutline } from "react-icons/io5";
import AdminLayout from "@/layouts/AdminLayout";
import Input from "@/components/Input";
import DataTable, { type Column } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";
import { fetchDoctors, setDoctorActive } from "@/services/doctorService";
import type { Doctor } from "@/types/models";

const PAGE_SIZE = 8;

export default function Doctors() {
  const [rows, setRows] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Doctor | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDoctors({ search, page, pageSize: PAGE_SIZE });
      setRows(res.rows);
      setTotal(res.total);
    } catch (err: any) {
      setError(err?.message || "Unable to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    load();
  };

  const toggleActive = async (doctor: Doctor) => {
    setTogglingId(doctor.id);
    try {
      await setDoctorActive(doctor.id, !(doctor.is_active ?? true));
      await load();
    } catch (err: any) {
      setError(err?.message || "Unable to update doctor status.");
    } finally {
      setTogglingId(null);
    }
  };

  const columns: Column<Doctor>[] = [
    {
      key: "name",
      header: "Doctor",
      render: (d) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary-tint)] text-[var(--color-primary)] font-bold text-[var(--font-xs)] shrink-0">
            {(d.full_name || "D").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-[var(--color-text)]">{d.full_name || "Unnamed"}</p>
            <p className="text-[var(--font-xs)] text-[var(--color-subtext)]">{d.specialty || "—"}</p>
          </div>
        </div>
      ),
    },
    { key: "clinic", header: "Clinic", render: (d) => d.clinic_name || "—" },
    { key: "fee", header: "Fee", render: (d) => (d.consultation_fee != null ? `₹${d.consultation_fee}` : "—") },
    { key: "status", header: "Status", render: (d) => <StatusBadge status={d.is_active === false ? "inactive" : "active"} /> },
    {
      key: "actions",
      header: "Actions",
      render: (d) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSelected(d)}
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-subtext)] hover:bg-[var(--color-background)]"
            aria-label="View doctor"
          >
            <IoEyeOutline size={17} />
          </button>
          <button
            onClick={() => toggleActive(d)}
            disabled={togglingId === d.id}
            className={`flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--color-background)] disabled:opacity-50 ${
              d.is_active === false ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"
            }`}
            aria-label={d.is_active === false ? "Activate doctor" : "Deactivate doctor"}
          >
            {d.is_active === false ? <IoCheckmarkCircleOutline size={17} /> : <IoBanOutline size={17} />}
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Doctors">
      <form onSubmit={handleSearchSubmit} className="mb-4 max-w-sm">
        <Input
          placeholder="Search doctors by name..."
          icon={<IoSearchOutline size={18} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(d) => d.id}
        loading={loading}
        error={error}
        onRetry={load}
        emptyTitle="No doctors found"
        emptyDescription={search ? "Try a different search term." : "No doctors have registered yet."}
      />

      {!loading && !error && total > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.full_name || "Doctor details"}>
        {selected && (
          <div className="flex flex-col gap-3 text-[var(--font-sm)]">
            <Detail label="Specialty" value={selected.specialty} />
            <Detail label="Qualification" value={selected.qualification} />
            <Detail label="Experience" value={selected.experience_years ? `${selected.experience_years} years` : null} />
            <Detail label="License number" value={selected.license_number} />
            <Detail label="Clinic" value={selected.clinic_name} />
            <Detail label="Address" value={selected.clinic_address} />
            <Detail label="Consultation fee" value={selected.consultation_fee != null ? `₹${selected.consultation_fee}` : null} />
            <Detail label="About" value={selected.about} />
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
