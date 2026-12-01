const styles = {
  PENDING: "bg-gold/15 text-gold border-gold/30",
  CONFIRMED: "bg-jungle/10 text-jungle border-jungle/20",
  CANCELLED: "bg-red-50 text-red-600 border-red-200",
  COMPLETED: "bg-mist/15 text-mist border-mist/30",
  active: "bg-jungle/10 text-jungle border-jungle/20",
  inactive: "bg-sand text-muted border-sand",
};

export function StatusBadge({ status, children }) {
  const key = status || "";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${styles[key] || "bg-sand text-muted border-sand"}`}
    >
      {children || status}
    </span>
  );
}
