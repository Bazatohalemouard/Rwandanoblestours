export function Loader({ label = "Loading…", full = false }) {
  return (
    <div className={full ? "grid min-h-[70vh] place-items-center" : "grid place-items-center py-16"}>
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-sand border-t-gold" />
        {label ? <span className="text-sm text-muted">{label}</span> : null}
      </div>
    </div>
  );
}
