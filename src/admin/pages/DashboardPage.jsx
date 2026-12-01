import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BedDouble, CalendarCheck, MessageSquare, RefreshCw, Wallet } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Loader } from "../components/Loader";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { StatusBadge } from "../components/StatusBadge";
import { api, apiError } from "../api";
import { formatDateTime } from "../utils/format";

const cards = [
  {
    key: "pending",
    label: "Pending bookings",
    icon: CalendarCheck,
    to: "/admin/bookings",
    accent: "bg-gold/15 text-gold",
  },
  {
    key: "listings",
    label: "Active listings",
    icon: BedDouble,
    to: "/admin/listings",
    accent: "bg-brand/10 text-brand",
  },
  {
    key: "unread",
    label: "Unread messages",
    icon: MessageSquare,
    to: "/admin/messages",
    accent: "bg-jungle/10 text-jungle",
  },
  {
    key: "bookings",
    label: "Total bookings",
    icon: Wallet,
    to: "/admin/bookings",
    accent: "bg-mist/15 text-mist",
  },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/admin/stats");
      setStats(data);
    } catch (requestError) {
      setError(apiError(requestError, "Could not load dashboard"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  const values = {
    pending: stats?.bookings?.byStatus?.PENDING ?? 0,
    listings: stats?.listings?.active ?? 0,
    unread: stats?.messages?.unread ?? 0,
    bookings: stats?.bookings?.total ?? 0,
  };

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A quick look at what needs your attention today."
        action={
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </Button>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}

      {loading && !stats ? (
        <Loader />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ key, label, icon: Icon, to, accent }) => (
              <Link
                key={key}
                to={to}
                className="group rounded-2xl border border-sand bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-gold/40 hover:shadow-md"
              >
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${accent}`}>
                  <Icon size={19} />
                </div>
                <p className="mt-4 font-display text-3xl font-bold text-brand">{values[key]}</p>
                <p className="mt-1 text-sm text-muted">{label}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-sand bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-brand">Latest bookings</h2>
                <p className="text-xs text-muted">The five most recent requests.</p>
              </div>
              <Link to="/admin/bookings" className="text-xs font-semibold text-gold hover:underline">
                View all →
              </Link>
            </div>

            {stats?.bookings?.recent?.length ? (
              <div className="divide-y divide-sand">
                {stats.bookings.recent.map((booking) => (
                  <Link
                    key={booking.id}
                    to="/admin/bookings"
                    className="flex flex-wrap items-center gap-3 px-5 py-3 transition hover:bg-cream"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-brand">
                        {booking.name} <span className="font-normal text-muted">· {booking.reference}</span>
                      </p>
                      <p className="truncate text-xs text-muted">
                        {booking.listing?.title || "General booking"} · {formatDateTime(booking.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-sm text-muted">No bookings yet.</p>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-sand bg-white p-5 shadow-sm">
              <h3 className="font-display text-base font-bold text-brand">Listings by type</h3>
              <div className="mt-3 space-y-2 text-sm">
                {Object.entries(stats?.listings?.byType || {}).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-muted">{type.replace("_", " ")}</span>
                    <span className="font-semibold text-brand">{count}</span>
                  </div>
                ))}
                {!Object.keys(stats?.listings?.byType || {}).length ? (
                  <p className="text-muted">No listings yet.</p>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-white p-5 shadow-sm">
              <h3 className="font-display text-base font-bold text-brand">Bookings by status</h3>
              <div className="mt-3 space-y-2 text-sm">
                {Object.entries(stats?.bookings?.byStatus || {}).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-muted">{status}</span>
                    <span className="font-semibold text-brand">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
