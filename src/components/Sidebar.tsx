import { NavLink } from "react-router-dom";
import {
  IoGridOutline,
  IoMedkitOutline,
  IoPeopleOutline,
  IoCalendarOutline,
  IoCardOutline,
  IoBarChartOutline,
  IoSettingsOutline,
  IoLogOutOutline,
  IoClose,
  IoTicketOutline,
  IoTimeOutline,
  IoNotificationsOutline,
} from "react-icons/io5";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: IoGridOutline },
  { to: "/admin/doctors", label: "Doctors", icon: IoMedkitOutline },
  { to: "/admin/patients", label: "Patients", icon: IoPeopleOutline },
  { to: "/admin/appointments", label: "Appointments", icon: IoCalendarOutline },
  { to: "/admin/tokens", label: "Token Management", icon: IoTicketOutline },
  { to: "/admin/doctor-schedule", label: "Doctor Schedule", icon: IoTimeOutline },
  { to: "/admin/payments", label: "Payments", icon: IoCardOutline },
  { to: "/admin/notifications", label: "Notifications", icon: IoNotificationsOutline },
  { to: "/admin/reports", label: "Reports", icon: IoBarChartOutline },
  { to: "/admin/settings", label: "Settings", icon: IoSettingsOutline },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { logout } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={onCloseMobile} />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[var(--sidebar-width)] shrink-0 flex flex-col bg-[var(--color-card)] border-r border-[var(--color-border)] transition-transform duration-200 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
      >
        <div className="flex items-center justify-between px-5 h-[var(--header-height)] border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="DocBook" className="h-9 w-9 rounded-[var(--radius-sm)] object-contain" />
            <div className="leading-tight">
              <p className="text-[var(--font-md)] font-bold text-[var(--color-text)]">DocBook</p>
              <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-subtext)]">Admin</p>
            </div>
          </div>
          <button className="lg:hidden text-[var(--color-subtext)]" onClick={onCloseMobile} aria-label="Close menu">
            <IoClose size={22} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[var(--radius-md)] px-3.5 h-11 text-[var(--font-sm)] font-medium transition-colors ${isActive
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-subtext)] hover:bg-[var(--color-background)] hover:text-[var(--color-text)]"
                }`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--color-border)]">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-[var(--radius-md)] px-3.5 h-11 text-[var(--font-sm)] font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-tint)] transition-colors"
          >
            <IoLogOutOutline size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}