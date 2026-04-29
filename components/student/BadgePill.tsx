export function BadgePill({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary-dark)]">
      {label}
    </span>
  );
}
