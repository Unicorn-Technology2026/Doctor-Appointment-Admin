import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-lg)] font-semibold text-[var(--font-sm)] px-4 h-11 transition-colors disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap";

const variants: Record<string, string> = {
  primary: "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] shadow-[var(--shadow-card)]",
  secondary: "bg-white text-[var(--color-primary)] border border-[var(--color-border)] hover:bg-[var(--color-primary-tint)]",
  ghost: "bg-transparent text-[var(--color-subtext)] hover:bg-[var(--color-background)]",
  danger: "bg-[var(--color-danger)] text-white hover:opacity-90",
};

export default function Button({
  variant = "primary",
  loading,
  icon,
  fullWidth,
  children,
  className = "",
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${base} ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}
