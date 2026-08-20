import { IoChevronDown } from "react-icons/io5";

interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export default function Dropdown({ value, options, onChange, label, className = "" }: DropdownProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <label className="text-[var(--font-sm)] font-medium text-[var(--color-text)]">{label}</label>}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-input-bg)] h-11 pl-3.5 pr-9 text-[var(--font-sm)] text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <IoChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-subtext)]" size={16} />
      </div>
    </div>
  );
}
