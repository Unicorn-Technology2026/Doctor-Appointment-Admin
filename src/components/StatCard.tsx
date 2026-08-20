import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  tone?: "primary" | "secondary" | "success" | "warning";
  change?: { value: string; positive: boolean };
}

const toneStyles: Record<string, string> = {
  primary: "bg-[var(--color-primary-tint)] text-[var(--color-primary)]",
  secondary: "bg-[var(--color-secondary-tint)] text-[var(--color-secondary)]",
  success: "bg-[var(--color-success-tint)] text-[var(--color-success)]",
  warning: "bg-[var(--color-warning-tint)] text-[var(--color-warning)]",
};

export default function StatCard({ title, value, icon, tone = "primary", change }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] p-5 shadow-[var(--shadow-card)]">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-xl ${toneStyles[tone]}`}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[var(--font-xs)] font-medium text-[var(--color-subtext)] truncate">{title}</p>
        <div className="flex items-baseline gap-2">
          <p className="text-[var(--font-xxl)] font-bold text-[var(--color-text)] leading-tight">{value}</p>
          {change && (
            <span className={`text-[var(--font-xs)] font-semibold ${change.positive ? "text-[var(--color-success)]" : "text-[var(--color-danger)]"}`}>
              {change.positive ? "+" : ""}
              {change.value}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
