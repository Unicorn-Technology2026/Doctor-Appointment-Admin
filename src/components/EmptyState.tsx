import type { ReactNode } from "react";
import { IoAlertCircleOutline, IoFileTrayOutline } from "react-icons/io5";
import Button from "./Button";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  tone?: "empty" | "error";
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon,
  title,
  description,
  tone = "empty",
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 px-6 text-center">
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl mb-1 ${
          tone === "error"
            ? "bg-[var(--color-danger-tint)] text-[var(--color-danger)]"
            : "bg-[var(--color-background)] text-[var(--color-subtext)]"
        }`}
      >
        {icon ?? (tone === "error" ? <IoAlertCircleOutline /> : <IoFileTrayOutline />)}
      </span>
      <p className="text-[var(--font-md)] font-semibold text-[var(--color-text)]">{title}</p>
      {description && <p className="text-[var(--font-sm)] text-[var(--color-subtext)] max-w-sm">{description}</p>}
      {actionLabel && onAction && (
        <div className="mt-3">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
