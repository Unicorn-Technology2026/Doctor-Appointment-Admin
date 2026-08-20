import { useState, type FormEvent } from "react";
import AdminLayout from "@/layouts/AdminLayout";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { IoLockClosedOutline, IoCheckmarkCircleOutline, IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";

export default function Settings() {
  const { admin } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password: newPassword });
      if (err) throw err;
      setSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err?.message || "Unable to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Settings">
      <div className="max-w-lg flex flex-col gap-6">
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5">
          <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Admin Profile</h3>
          <div className="flex flex-col gap-2 text-[var(--font-sm)]">
            <div className="flex justify-between border-b border-[var(--color-border)] pb-2">
              <span className="text-[var(--color-subtext)]">Name</span>
              <span className="font-medium text-[var(--color-text)]">{admin?.full_name || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-subtext)]">Email</span>
              <span className="font-medium text-[var(--color-text)]">{admin?.email}</span>
            </div>
          </div>
        </div>

        <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-5">
          <h3 className="text-[var(--font-md)] font-semibold text-[var(--color-text)] mb-4">Change Password</h3>

          {success && (
            <div className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-success-tint)] text-[var(--color-success)] text-[var(--font-sm)] px-3.5 py-2.5 mb-4">
              <IoCheckmarkCircleOutline size={17} /> Password updated successfully.
            </div>
          )}
          {error && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-danger-tint)] text-[var(--color-danger)] text-[var(--font-sm)] px-3.5 py-2.5 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
            <Input
              label="New password"
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              icon={<IoLockClosedOutline size={18} />}
              disabled={loading}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  className="text-[var(--color-subtext)] shrink-0"
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                >
                  {showNewPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
                </button>
              }
            />
            <Input
              label="Confirm new password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<IoLockClosedOutline size={18} />}
              disabled={loading}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="text-[var(--color-subtext)] shrink-0"
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
                </button>
              }
            />
            <Button type="submit" loading={loading} className="self-start">
              Update password
            </Button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}