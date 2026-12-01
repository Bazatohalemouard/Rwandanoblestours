import { useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Drawer } from "../components/Drawer";
import { Input, Select, Textarea } from "../components/FormControls";
import { Loader } from "../components/Loader";
import { Pagination } from "../components/Pagination";
import { StatusBadge } from "../components/StatusBadge";
import { api, apiError, validationDetails } from "../api";
import { formatDate, formatDateTime } from "../utils/format";

const STATUSES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"];

function DetailRow({ label, value }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-0.5 whitespace-pre-wrap text-sm text-charcoal">{value || "—"}</p>
    </div>
  );
}

export default function BookingsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/admin/bookings", {
        params: {
          page,
          limit: 10,
          status: status || undefined,
          q: query || undefined,
        },
      });
      setItems(data.items);
      setMeta({ total: data.total, page: data.page, pages: data.pages });
    } catch (requestError) {
      setError(apiError(requestError, "Could not load bookings"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, query]);

  const openBooking = (booking) => {
    setSelected(booking);
    setStatusDraft(booking.status);
    setNoteDraft(booking.adminNote || "");
    setSaved("");
  };

  const closeBooking = () => {
    setSelected(null);
    setSaved("");
  };

  const saveBooking = async () => {
    if (!selected) return;
    setSaving(true);
    setError("");
    setSaved("");
    try {
      const { data } = await api.patch(`/api/admin/bookings/${selected.id}`, {
        status: statusDraft,
        adminNote: noteDraft.trim() || null,
      });
      setSelected(data);
      setItems((current) =>
        current.map((item) => (item.id === data.id ? { ...item, ...data } : item))
      );
      setSaved("Booking updated.");
    } catch (requestError) {
      setError(
        validationDetails(requestError) || apiError(requestError, "Could not update booking")
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteBooking = async (booking = selected) => {
    if (!booking) return;
    const confirmed = window.confirm(
      `Delete booking ${booking.reference}? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setSaved("");
    try {
      await api.delete(`/api/admin/bookings/${booking.id}`);
      setItems((current) => current.filter((item) => item.id !== booking.id));
      setMeta((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
      if (selected?.id === booking.id) closeBooking();
      if (items.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await load();
      }
    } catch (requestError) {
      setError(apiError(requestError, "Could not delete booking"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Review requests, confirm trips and leave internal notes."
      />

      {error && !selected ? <Alert tone="error">{error}</Alert> : null}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search reference, name or email…"
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="sm:w-48"
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
        {loading ? (
          <Loader label="Loading bookings…" />
        ) : items.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">No bookings found.</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-brand text-cream">
                  <tr className="text-[11px] uppercase tracking-wide">
                    <th className="px-4 py-3 font-semibold">Reference</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Listing</th>
                    <th className="px-4 py-3 font-semibold">Start</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {items.map((booking) => (
                    <tr
                      key={booking.id}
                      onClick={() => openBooking(booking)}
                      className="cursor-pointer transition hover:bg-cream"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-brand">
                        {booking.reference}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-brand">{booking.name}</p>
                        <p className="text-xs text-muted">{booking.email}</p>
                      </td>
                      <td className="max-w-[16rem] truncate px-4 py-3 text-muted">
                        {booking.listing?.title || "General"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted">
                        {formatDate(booking.startDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                        {formatDateTime(booking.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            deleteBooking(booking);
                          }}
                          disabled={deleting}
                          aria-label={`Delete booking ${booking.reference}`}
                          title="Delete booking"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-sand md:hidden">
              {items.map((booking) => (
                <div key={booking.id} className="flex items-stretch transition hover:bg-cream">
                  <button
                    type="button"
                    onClick={() => openBooking(booking)}
                    className="min-w-0 flex-1 p-4 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-brand">
                        {booking.reference}
                      </span>
                      <StatusBadge status={booking.status} />
                    </div>
                    <p className="mt-2 font-semibold text-brand">{booking.name}</p>
                    <p className="text-xs text-muted">{booking.email}</p>
                    <p className="mt-1 text-xs text-muted">
                      {booking.listing?.title || "General"} · {formatDate(booking.startDate)}
                    </p>
                  </button>
                  <div className="flex items-center pr-3">
                    <button
                      type="button"
                      onClick={() => deleteBooking(booking)}
                      disabled={deleting}
                      aria-label={`Delete booking ${booking.reference}`}
                      title="Delete booking"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination page={meta.page} pages={meta.pages} total={meta.total} onChange={setPage} />
          </>
        )}
      </div>

      <Drawer
        open={Boolean(selected)}
        onClose={closeBooking}
        title={selected?.reference || "Booking"}
        subtitle={selected?.listing?.title || "General booking"}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="danger"
              onClick={() => deleteBooking(selected)}
              loading={deleting}
              disabled={saving}
              type="button"
              className="mr-auto"
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete
            </Button>
            <Button variant="ghost" onClick={closeBooking} type="button" disabled={deleting}>
              Close
            </Button>
            <Button onClick={saveBooking} loading={saving} disabled={deleting}>
              Save changes
            </Button>
          </div>
        }
      >
        {selected ? (
          <div className="space-y-5">
            {error ? <Alert tone="error">{error}</Alert> : null}
            {saved ? <Alert tone="success">{saved}</Alert> : null}

            <div className="grid gap-4 rounded-xl border border-sand bg-white p-4 sm:grid-cols-2">
              <DetailRow label="Customer" value={selected.name} />
              <DetailRow label="Email" value={selected.email} />
              <DetailRow label="Phone" value={selected.phone} />
              <DetailRow label="Nationality" value={selected.nationality} />
              <DetailRow label="Travelers" value={selected.travelers} />
              <DetailRow label="Start date" value={formatDate(selected.startDate)} />
              <DetailRow label="Accommodation" value={selected.accommodation} />
              <DetailRow label="Dietary needs" value={selected.dietaryNeeds} />
            </div>

            <DetailRow label="Special requests" value={selected.specialRequests} />
            <DetailRow label="Created" value={formatDateTime(selected.createdAt)} />

            <div className="rounded-xl border border-gold/30 bg-gold-pale/50 p-4">
              <p className="mb-3 text-sm font-semibold text-brand">Manage booking</p>
              <div className="space-y-4">
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                    Status
                  </p>
                  <Select
                    value={statusDraft}
                    onChange={(event) => setStatusDraft(event.target.value)}
                  >
                    {STATUSES.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                    Internal note
                  </p>
                  <Textarea
                    rows={4}
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder="Only visible to admins…"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
