import type { ReactNode } from "react";
import LoadingState from "./LoadingState";
import EmptyState from "./EmptyState";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
}

export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  emptyTitle = "No records found.",
  emptyDescription,
  onRetry,
}: DataTableProps<T>) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-background)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-[var(--font-xs)] font-semibold uppercase tracking-wide text-[var(--color-subtext)] ${col.className ?? ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!loading && !error &&
              rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-background)] transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3.5 text-[var(--font-sm)] text-[var(--color-text)] align-middle ${col.className ?? ""}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {loading && <LoadingState label="Loading data..." />}

      {!loading && error && (
        <EmptyState tone="error" title="Unable to load data" description={error} actionLabel={onRetry ? "Try again" : undefined} onAction={onRetry} />
      )}

      {!loading && !error && rows.length === 0 && <EmptyState title={emptyTitle} description={emptyDescription} />}
    </div>
  );
}
