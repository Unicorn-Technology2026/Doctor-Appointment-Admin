import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { getCurrentAdmin, loginAdmin, logoutAdmin } from "@/services/authService";
import type { AdminProfile } from "@/types/models";

interface AuthContextValue {
  admin: AdminProfile | null;
  status: "checking" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>("checking");

  useEffect(() => {
    let cancelled = false;

    getCurrentAdmin()
      .then((profile) => {
        if (cancelled) return;
        setAdmin(profile);
        setStatus(profile ? "authenticated" : "unauthenticated");
      })
      .catch(() => {
        if (!cancelled) setStatus("unauthenticated");
      });

    // Keep this in sync if the session expires or is revoked elsewhere
    // (e.g. another tab logging out).
    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAdmin(null);
        setStatus("unauthenticated");
      }
    });

    return () => {
      cancelled = true;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const profile = await loginAdmin(email, password);
    setAdmin(profile);
    setStatus("authenticated");
  };

  const logout = async () => {
    await logoutAdmin();
    setAdmin(null);
    setStatus("unauthenticated");
  };

  return (
    <AuthContext.Provider value={{ admin, status, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
