import { useState } from "react";
import { IoMenuOutline, IoNotificationsOutline, IoChevronDown, IoLogOutOutline, IoPersonOutline } from "react-icons/io5";
import { useAuth } from "@/context/AuthContext";

interface HeaderProps {
  title: string;
  onOpenMobileMenu: () => void;
}

export default function Header({ title, onOpenMobileMenu }: HeaderProps) {
  const { admin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = (admin?.full_name || admin?.email || "A")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 h-[var(--header-height)] px-4 lg:px-6 bg-[var(--color-card)] border-b border-[var(--color-border)]">
      <div className="flex items-center gap-3 min-w-0">
        <button
          className="lg:hidden text-[var(--color-text)] shrink-0"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <IoMenuOutline size={26} />
        </button>
        <h1 className="text-[var(--font-xl)] font-bold text-[var(--color-text)] truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-subtext)] hover:bg-[var(--color-background)]"
          aria-label="Notifications"
        >
          <IoNotificationsOutline size={21} />
          <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-[var(--color-danger)]" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-[var(--radius-lg)] px-2 py-1.5 hover:bg-[var(--color-background)]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] text-white text-[var(--font-xs)] font-bold">
              {initials}
            </span>
            <span className="hidden sm:block text-left leading-tight">
              <p className="text-[var(--font-sm)] font-semibold text-[var(--color-text)]">
                {admin?.full_name || "Admin"}
              </p>
              <p className="text-[10px] text-[var(--color-subtext)] truncate max-w-[140px]">{admin?.email}</p>
            </span>
            <IoChevronDown size={14} className="hidden sm:block text-[var(--color-subtext)]" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-48 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg py-1 z-20">
                <a
                  href="/admin/settings"
                  className="flex items-center gap-2 px-3.5 py-2.5 text-[var(--font-sm)] text-[var(--color-text)] hover:bg-[var(--color-background)]"
                >
                  <IoPersonOutline size={16} /> Profile settings
                </a>
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 px-3.5 py-2.5 text-[var(--font-sm)] text-[var(--color-danger)] hover:bg-[var(--color-danger-tint)]"
                >
                  <IoLogOutOutline size={16} /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
