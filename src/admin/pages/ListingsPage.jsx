import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Input, Select } from "../components/FormControls";
import { Loader } from "../components/Loader";
import { Pagination } from "../components/Pagination";
import { StatusBadge } from "../components/StatusBadge";
import { ListingForm } from "./ListingForm";
import { api, apiError } from "../api";
import { formatMoney } from "../utils/format";

const TYPE_LABELS = {
  TRIP: "Trip",
  HOTEL: "Hotel",
  CAR_RENTAL: "Car rental",
  TRANSFER: "Transfer",
  OTHER: "Other",
};

const SERVICE_LABELS = {
  tours: "Tours & Safaris",
  hotels: "Hotel Bookings",
  "car-rentals": "Car Rentals",
  "airport-transfers": "Airport Transfers",
  taxi: "Transport Services",
  visa: "Visa & Travel Advisory",
};

export default function ListingsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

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
      const { data } = await api.get("/api/admin/listings", {
        params: { page, limit: 10, q: query || undefined, type: type || undefined },
      });
      setItems(data.items);
      setMeta({ total: data.total, page: data.page, pages: data.pages });
    } catch (requestError) {
      setError(apiError(requestError, "Could not load listings"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, query, type]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (listing) => {
    setEditing(listing);
    setFormOpen(true);
  };

  const handleSaved = () => {
    setFormOpen(false);
    if (!editing) setPage(1);
    load();
  };

  const toggleActive = async (listing) => {
    setError("");
    try {
      const { data } = await api.patch(`/api/admin/listings/${listing.id}`, {
        isActive: !listing.isActive,
      });
      setItems((current) =>
        current.map((item) => (item.id === listing.id ? { ...item, isActive: data.isActive } : item))
      );
    } catch (requestError) {
      setError(apiError(requestError, "Could not update listing"));
    }
  };

  const remove = async (listing) => {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    setError("");
    try {
      await api.delete(`/api/admin/listings/${listing.id}`);
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        load();
      }
    } catch (requestError) {
      setError(apiError(requestError, "Could not delete listing"));
    }
  };

  return (
    <div>
      <PageHeader
        title="Listings"
        description="Trips, hotels and services shown on the public website."
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> Add listing
          </Button>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title or country…"
            className="pl-9"
          />
        </div>
        <Select value={type} onChange={(event) => setType(event.target.value)} className="sm:w-48">
          <option value="">All types</option>
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
        {loading ? (
          <Loader label="Loading listings…" />
        ) : items.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-muted">No listings found.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={openCreate}>
              <Plus size={14} /> Create one
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-brand text-cream">
                  <tr className="text-[11px] uppercase tracking-wide">
                    <th className="px-4 py-3 font-semibold">Listing</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Rating</th>
                    <th className="px-4 py-3 font-semibold">Active</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand">
                  {items.map((listing) => (
                    <tr key={listing.id} className="transition hover:bg-cream">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                            {listing.image ? (
                              <img
                                src={listing.image}
                                alt=""
                                className="h-full w-full object-cover"
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src = "/images/img_placeholder.png";
                                }}
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-brand">{listing.title}</p>
                            <p className="truncate text-xs text-muted">
                              {listing.country || "—"} · {listing.duration || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={listing.isActive ? "active" : "inactive"}>
                          {TYPE_LABELS[listing.type] || listing.type}
                        </StatusBadge>
                        <p className="mt-1 text-[11px] text-muted">
                          {SERVICE_LABELS[listing.service] || "No service page"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-brand">
                        {formatMoney(listing.price, listing.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-muted">
                          <Star size={13} className="fill-gold text-gold" />
                          {listing.rating || 0}
                          <span className="text-xs">({listing.reviews || 0})</span>
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={listing.isActive}
                          onClick={() => toggleActive(listing)}
                          className={`relative h-5 w-9 rounded-full transition ${
                            listing.isActive ? "bg-jungle" : "bg-sand"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                              listing.isActive ? "left-[18px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(listing)}
                            className="rounded-lg p-2 text-muted transition hover:bg-sand hover:text-brand"
                            aria-label="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(listing)}
                            className="rounded-lg p-2 text-muted transition hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="divide-y divide-sand md:hidden">
              {items.map((listing) => (
                <div key={listing.id} className="p-4">
                  <div className="flex gap-3">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
                      {listing.image ? (
                        <img
                          src={listing.image}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = "/images/img_placeholder.png";
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-brand">{listing.title}</p>
                      <p className="text-xs text-muted">
                        {listing.country || "—"} · {TYPE_LABELS[listing.type] || listing.type} ·{" "}
                        {SERVICE_LABELS[listing.service] || "No service page"}
                      </p>
                      <p className="mt-1 text-sm font-medium text-brand">
                        {formatMoney(listing.price, listing.currency)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleActive(listing)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-muted"
                    >
                      <span
                        className={`relative h-5 w-9 rounded-full transition ${
                          listing.isActive ? "bg-jungle" : "bg-sand"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                            listing.isActive ? "left-[18px]" : "left-0.5"
                          }`}
                        />
                      </span>
                      {listing.isActive ? "Active" : "Inactive"}
                    </button>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(listing)}>
                        <Pencil size={14} /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => remove(listing)}>
                        <Trash2 size={14} /> Delete
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Pagination page={meta.page} pages={meta.pages} total={meta.total} onChange={setPage} />
          </>
        )}
      </div>

      {formOpen ? (
        <ListingForm
          key={editing?.id || "new"}
          open={formOpen}
          listing={editing}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
