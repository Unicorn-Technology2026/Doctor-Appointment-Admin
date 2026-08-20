import { IoChevronBack, IoChevronForward } from "react-icons/io5";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between px-1 py-3 text-[var(--font-sm)] text-[var(--color-subtext)]">
      <span>
        Showing <strong className="text-[var(--color-text)]">{from}</strong>–
        <strong className="text-[var(--color-text)]">{to}</strong> of{" "}
        <strong className="text-[var(--color-text)]">{total}</strong>
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] disabled:opacity-40 hover:bg-[var(--color-background)]"
          aria-label="Previous page"
        >
          <IoChevronBack size={16} />
        </button>
        <span className="px-2">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] disabled:opacity-40 hover:bg-[var(--color-background)]"
          aria-label="Next page"
        >
          <IoChevronForward size={16} />
        </button>
      </div>
    </div>
  );
}
