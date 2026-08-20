import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  trailing?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, trailing, className = "", id, ...rest }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-[var(--font-sm)] font-medium text-[var(--color-text)]">
            {label}
          </label>
        )}
        <div
          className={`flex items-center gap-2 rounded-[var(--radius-lg)] border bg-[var(--color-input-bg)] px-3.5 h-11 transition-colors ${
            error ? "border-[var(--color-danger)]" : "border-[var(--color-border)] focus-within:border-[var(--color-primary)]"
          }`}
        >
          {icon && <span className="text-[var(--color-subtext)] shrink-0 flex items-center">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={`flex-1 min-w-0 bg-transparent outline-none text-[var(--font-sm)] text-[var(--color-text)] placeholder:text-[var(--color-subtext)] ${className}`}
            {...rest}
          />
          {trailing}
        </div>
        {error && <span className="text-[var(--font-xs)] text-[var(--color-danger)]">{error}</span>}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
