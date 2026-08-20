export default function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-[var(--color-subtext)]">
      <span className="h-8 w-8 rounded-full border-[3px] border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" />
      <p className="text-[var(--font-sm)]">{label}</p>
    </div>
  );
}
