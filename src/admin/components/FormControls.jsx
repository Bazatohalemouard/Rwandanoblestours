const base =
  "w-full rounded-lg border border-sand bg-white px-3 py-2 text-sm text-charcoal shadow-sm outline-none transition placeholder:text-muted/60 focus:border-gold focus:ring-2 focus:ring-gold/20";

export function Label({ children, htmlFor, hint }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
      {children}
      {hint ? <span className="ml-1 font-normal normal-case text-muted/70">{hint}</span> : null}
    </label>
  );
}

export function Input({ className = "", ...props }) {
  return <input {...props} className={`${base} ${className}`} />;
}

export function Textarea({ className = "", rows = 3, ...props }) {
  return <textarea rows={rows} {...props} className={`${base} resize-y ${className}`} />;
}

export function Select({ className = "", children, ...props }) {
  return (
    <select {...props} className={`${base} ${className}`}>
      {children}
    </select>
  );
}

export function Field({ label, hint, children, className = "" }) {
  return (
    <div className={className}>
      <Label hint={hint}>{label}</Label>
      {children}
    </div>
  );
}
