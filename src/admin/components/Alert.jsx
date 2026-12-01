const tones = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-jungle/20 bg-jungle/10 text-jungle",
  info: "border-gold/30 bg-gold-pale text-brand",
};

export function Alert({ tone = "info", children, onDismiss }) {
  if (!children) return null;

  return (
    <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${tones[tone] || tones.info}`}>
      <div className="flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-semibold uppercase tracking-wide opacity-70 hover:opacity-100"
          aria-label="Dismiss"
        >
          ✕
        </button>
      ) : null}
    </div>
  );
}
