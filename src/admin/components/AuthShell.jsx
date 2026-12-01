import { Link } from "react-router-dom";

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand p-12 text-cream lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold font-display text-xl font-black text-brand">
              N
            </span>
            <div>
              <p className="font-display text-lg font-bold tracking-wide">NOBE</p>
              <p className="text-xs uppercase tracking-[0.2em] text-cream/60">Admin console</p>
            </div>
          </div>
        </div>
        <div className="max-w-md">
          <p className="font-display text-4xl font-bold leading-tight">
            Rwanda Noble Tours
            <span className="block text-gold">back office</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            Manage listings, bookings and guest messages from one place.
          </p>
        </div>
        <p className="text-xs text-cream/40">© {new Date().getFullYear()} Rwanda Noble Tours</p>
      </div>

      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-gold lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand font-display text-lg font-black text-gold">
              N
            </span>
            NOBE Admin
          </Link>

          <h1 className="font-display text-3xl font-bold text-brand">{title}</h1>
          {subtitle ? <p className="mt-2 text-sm text-muted">{subtitle}</p> : null}

          <div className="mt-7 rounded-2xl border border-sand bg-white p-6 shadow-sm sm:p-7">{children}</div>
        </div>
      </div>
    </div>
  );
}
