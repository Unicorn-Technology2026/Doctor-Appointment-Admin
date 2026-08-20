import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { IoMailOutline, IoLockClosedOutline, IoEyeOutline, IoEyeOffOutline, IoAlertCircleOutline } from "react-icons/io5";
import { useAuth } from "@/context/AuthContext";
import Input from "@/components/Input";
import Button from "@/components/Button";

export default function Login() {
  const { status, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (status === "authenticated") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (loading) return; // guard against double submit
    setLoading(true);

    try {
      await login(trimmedEmail, password);
    } catch (err: any) {
      setError(err?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="DocBook" className="h-16 w-16 rounded-[var(--radius-md)] object-contain mb-3" />
          <p className="text-[var(--font-lg)] font-bold text-[var(--color-text)]">DocBook</p>
          <p className="text-[var(--font-sm)] text-[var(--color-subtext)]">Admin Dashboard</p>
        </div>

        <div className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-card)] p-6 sm:p-8">
          <h2 className="text-[var(--font-xl)] font-bold text-[var(--color-text)] mb-1">Admin Login</h2>
          <p className="text-[var(--font-sm)] text-[var(--color-subtext)] mb-6">
            Sign in to manage doctors, patients and appointments.
          </p>

          {error && (
            <div className="flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--color-danger-tint)] text-[var(--color-danger)] text-[var(--font-sm)] px-3.5 py-3 mb-4">
              <IoAlertCircleOutline size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="admin@example.com"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<IoMailOutline size={18} />}
              disabled={loading}
            />

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<IoLockClosedOutline size={18} />}
              disabled={loading}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[var(--color-subtext)] shrink-0"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
                </button>
              }
            />

            <label className="flex items-center gap-2 text-[var(--font-sm)] text-[var(--color-subtext)] select-none cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--color-primary)]"
              />
              Remember me
            </label>

            <Button type="submit" loading={loading} fullWidth>
              Login
            </Button>
          </form>
        </div>

        <p className="text-center text-[var(--font-xs)] text-[var(--color-subtext)] mt-6">
          Authorized personnel only. Contact your system administrator for access.
        </p>
      </div>
    </div>
  );
}
