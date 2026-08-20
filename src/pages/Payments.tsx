import AdminLayout from "@/layouts/AdminLayout";
import EmptyState from "@/components/EmptyState";
import { IoCardOutline } from "react-icons/io5";

export default function Payments() {
  return (
    <AdminLayout title="Payments">
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)]">
        <EmptyState
          icon={<IoCardOutline />}
          title="Payments aren't tracked in the backend yet"
          description="The existing Supabase project doesn't have a payments table, so this page isn't wired to real data. Once a payments table is added (payment id, appointment, amount, status, transaction reference), this page can list and filter real transactions the same way Appointments does."
        />
      </div>
    </AdminLayout>
  );
}
