type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const toneStyles: Record<Tone, string> = {
  success: "bg-[var(--color-success-tint)] text-[var(--color-success)]",
  warning: "bg-[var(--color-warning-tint)] text-[var(--color-warning)]",
  danger: "bg-[var(--color-danger-tint)] text-[var(--color-danger)]",
  info: "bg-[var(--color-primary-tint)] text-[var(--color-primary)]",
  neutral: "bg-[var(--color-background)] text-[var(--color-subtext)]",
};

const statusTone: Record<string, Tone> = {
  pending: "warning",
  confirmed: "info",
  completed: "success",
  cancelled: "danger",
  paid: "success",
  failed: "danger",
  refunded: "neutral",
  active: "success",
  inactive: "neutral",
};

export default function StatusBadge({ status }: { status: string }) {
  const tone = statusTone[status?.toLowerCase()] ?? "neutral";
  return (
    <span
      className={`inline-flex items-center rounded-[var(--radius-round)] px-2.5 py-1 text-[var(--font-xs)] font-semibold capitalize ${toneStyles[tone]}`}
    >
      {status}
    </span>
  );
}
