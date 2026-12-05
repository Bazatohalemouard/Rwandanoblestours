import { useMemo, useState } from "react";
import { ImagePlus, Plus, Star, Trash2, X } from "lucide-react";
import { Drawer } from "../components/Drawer";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Field, Input, Select, Textarea } from "../components/FormControls";
import { api, apiError, validationDetails } from "../api";

const TYPES = [
  { value: "TRIP", label: "Trip" },
  { value: "HOTEL", label: "Hotel" },
  { value: "CAR_RENTAL", label: "Car rental" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "OTHER", label: "Other" },
];

// Each public service page is keyed by these slugs. Listing types remain the
// broad category; the service slug decides exactly which page an item appears on.
const SERVICES = [
  { value: "tours", label: "Tours & Safaris", type: "TRIP" },
  { value: "hotels", label: "Hotel Bookings", type: "HOTEL" },
  { value: "car-rentals", label: "Car Rentals", type: "CAR_RENTAL" },
  { value: "airport-transfers", label: "Airport Transfers", type: "TRANSFER" },
  { value: "taxi", label: "Transport Services", type: "TRANSFER" },
  { value: "visa", label: "Visa & Travel Advisory", type: "OTHER" },
];

const splitComma = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const splitLines = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const trimOrNull = (value) => {
  const trimmed = value.trim();
  return trimmed || null;
};

const MAX_UPLOAD_BYTES = 3.5 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1800;

/**
 * Resize and compress large phone photos before upload. Vercel caps request
 * bodies at 4.5 MB, and most camera files are larger than that.
 */
async function prepareImage(file) {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const shouldCompress = scale < 1 || file.size > MAX_UPLOAD_BYTES;

    if (!shouldCompress) {
      bitmap.close?.();
      return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");
    if (!context) {
      bitmap.close?.();
      return file;
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function initialState(listing) {
  const extra = listing?.extra || {};
  const itinerary = Array.isArray(listing?.itinerary) && listing.itinerary.length
    ? listing.itinerary
    : [];

  return {
    type: listing?.type || "TRIP",
    service: listing?.service || "",
    title: listing?.title || "",
    subtitle: listing?.subtitle || "",
    country: listing?.country || "",
    price: listing?.price ?? "",
    currency: listing?.currency || "USD",
    duration: listing?.duration || "",
    groupSize: listing?.groupSize || "",
    difficulty: listing?.difficulty || "",
    badge: listing?.badge || "",
    image: listing?.image || "",
    gallery: Array.isArray(listing?.gallery) ? listing.gallery : [],
    categories: (listing?.categories || []).join(", "),
    highlights: (listing?.highlights || []).join("\n"),
    itinerary: itinerary.length
      ? itinerary.map((day, index) => ({
          day: day.day ?? index + 1,
          title: day.title || "",
          desc: day.desc || "",
        }))
      : [{ day: 1, title: "", desc: "" }],
    rating: listing?.rating ?? "",
    reviews: listing?.reviews ?? "",
    isActive: listing?.isActive ?? true,
    hotel: {
      stars: extra.stars ?? 4,
      pricePerNight: extra.pricePerNight ?? listing?.price ?? "",
      amenities: Array.isArray(extra.amenities) ? extra.amenities.join(", ") : "",
    },
  };
}

export function ListingForm({ open, listing, onClose, onSaved }) {
  const [form, setForm] = useState(() => initialState(listing));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [galleryUrl, setGalleryUrl] = useState("");

  const isHotel = form.type === "HOTEL";
  const drawerTitle = useMemo(
    () => (listing ? `Edit · ${listing.title}` : "Add listing"),
    [listing]
  );

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const changeType = (value) =>
    setForm((current) => {
      const currentService = SERVICES.find((item) => item.value === current.service);
      if (currentService?.type === value) return { ...current, type: value };

      const fallback = SERVICES.find((item) => item.type === value);
      return { ...current, type: value, service: fallback?.value || current.service };
    });

  const updateItinerary = (index, key, value) =>
    setForm((current) => ({
      ...current,
      itinerary: current.itinerary.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [key]: value } : row
      ),
    }));

  const addItinerary = () =>
    setForm((current) => ({
      ...current,
      itinerary: [
        ...current.itinerary,
        { day: current.itinerary.length + 1, title: "", desc: "" },
      ],
    }));

  const removeItinerary = (index) =>
    setForm((current) => ({
      ...current,
      itinerary: current.itinerary.filter((_, rowIndex) => rowIndex !== index),
    }));

  const uploadImages = async (fileList, asCover) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      const urls = [];
      for (const file of files) {
        const prepared = await prepareImage(file);
        const data = new FormData();
        data.append("image", prepared);
        const response = await api.post("/api/admin/uploads", data);
        urls.push(response.data.url);
      }
      setForm((current) => {
        // Uploading as cover replaces the cover. Uploading to the gallery keeps
        // the current cover, but a listing must never end up without one.
        if (asCover || !current.image) {
          return {
            ...current,
            image: urls[0],
            gallery: [...current.gallery, ...urls.slice(1)],
          };
        }
        return { ...current, gallery: [...current.gallery, ...urls] };
      });
    } catch (requestError) {
      setError(
        apiError(requestError, "Image upload failed. Try a smaller photo or paste an image URL.")
      );
    } finally {
      setUploading(false);
    }
  };

  const addGalleryUrl = () => {
    const url = galleryUrl.trim();
    if (!url) return;
    setForm((current) => {
      // A pasted gallery URL should also become the cover when none is set.
      if (!current.image) return { ...current, image: url };
      return { ...current, gallery: [...current.gallery, url] };
    });
    setGalleryUrl("");
  };

  const removeGallery = (index) => {
    setForm((current) => ({
      ...current,
      gallery: current.gallery.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const removeCover = () =>
    setForm((current) => ({
      ...current,
      image: current.gallery[0] || "",
      gallery: current.gallery.slice(1),
    }));

  const setCover = (url) => set("image", url);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (uploading) {
      setError("Please wait for the image upload to finish before saving.");
      return;
    }
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (form.price === "" || Number(form.price) < 0) {
      setError("A valid price is required.");
      return;
    }

    const gallery = form.gallery.filter(Boolean);
    const payload = {
      type: form.type,
      service: trimOrNull(form.service),
      title: form.title.trim(),
      subtitle: trimOrNull(form.subtitle),
      country: form.country.trim(),
      price: Number(form.price),
      currency: form.currency.trim() || "USD",
      duration: trimOrNull(form.duration),
      groupSize: trimOrNull(form.groupSize),
      difficulty: trimOrNull(form.difficulty),
      badge: trimOrNull(form.badge),
      image: trimOrNull(form.image) || gallery[0] || null,
      gallery,
      categories: splitComma(form.categories),
      highlights: splitLines(form.highlights),
      itinerary:
        form.type === "HOTEL"
          ? []
          : form.itinerary
              .filter((row) => String(row.title).trim() || String(row.desc).trim())
              .map((row, index) => ({
                day: Number(row.day) || index + 1,
                title: String(row.title).trim(),
                desc: String(row.desc).trim(),
              })),
      extra: isHotel
        ? {
            stars: Number(form.hotel.stars) || 0,
            pricePerNight: Number(form.hotel.pricePerNight) || Number(form.price),
            amenities: splitComma(form.hotel.amenities),
          }
        : null,
      rating: Number(form.rating) || 0,
      reviews: Number(form.reviews) || 0,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (listing) {
        await api.patch(`/api/admin/listings/${listing.id}`, payload);
      } else {
        await api.post("/api/admin/listings", payload);
      }
      onSaved();
    } catch (requestError) {
      setError(
        validationDetails(requestError) || apiError(requestError, "Could not save listing")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={drawerTitle}
      subtitle={listing ? "Update the details below." : "Create a new trip, hotel or service."}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button
            type="submit"
            form="listing-form"
            loading={saving}
            disabled={saving || uploading}
          >
            {uploading ? "Uploading image…" : listing ? "Save changes" : "Create listing"}
          </Button>
        </div>
      }
    >
      <form id="listing-form" onSubmit={handleSubmit} className="space-y-5">
        {error ? <Alert tone="error">{error}</Alert> : null}

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Type">
            <Select value={form.type} onChange={(event) => changeType(event.target.value)}>
              {TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Service page" hint="where it appears publicly">
            <Select value={form.service} onChange={(event) => set("service", event.target.value)}>
              <option value="">Not linked to a service</option>
              {SERVICES.map((service) => (
                <option key={service.value} value={service.value}>
                  {service.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Status">
            <div className="flex h-[38px] items-center gap-3 rounded-lg border border-sand bg-white px-3">
              <button
                type="button"
                role="switch"
                aria-checked={form.isActive}
                onClick={() => set("isActive", !form.isActive)}
                className={`relative h-5 w-9 rounded-full transition ${
                  form.isActive ? "bg-jungle" : "bg-sand"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                    form.isActive ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </button>
              <span className="text-sm text-charcoal">
                {form.isActive ? "Active — visible on website" : "Inactive — hidden"}
              </span>
            </div>
          </Field>
        </div>

        <Field label="Title">
          <Input
            required
            value={form.title}
            onChange={(event) => set("title", event.target.value)}
            placeholder="Rwanda Gorilla Trekking"
          />
        </Field>

        <Field label="Subtitle" hint="optional">
          <Textarea
            value={form.subtitle}
            onChange={(event) => set("subtitle", event.target.value)}
            placeholder="Short marketing description"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Country">
            <Input
              value={form.country}
              onChange={(event) => set("country", event.target.value)}
              placeholder="Rwanda"
            />
          </Field>
          <Field label="Badge" hint="optional">
            <Input
              value={form.badge}
              onChange={(event) => set("badge", event.target.value)}
              placeholder="Best Seller"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Price">
            <Input
              type="number"
              min="0"
              step="0.01"
              required
              value={form.price}
              onChange={(event) => set("price", event.target.value)}
            />
          </Field>
          <Field label="Currency">
            <Input
              value={form.currency}
              onChange={(event) => set("currency", event.target.value.toUpperCase())}
              maxLength={8}
            />
          </Field>
          <Field label="Rating" hint="0–5">
            <Input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={form.rating}
              onChange={(event) => set("rating", event.target.value)}
            />
          </Field>
        </div>

        {isHotel ? (
          <div className="rounded-xl border border-gold/30 bg-gold-pale/60 p-4">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand">
              <Star size={15} className="text-gold" /> Hotel details
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Stars">
                <Select
                  value={form.hotel.stars}
                  onChange={(event) =>
                    set("hotel", { ...form.hotel, stars: event.target.value })
                  }
                >
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <option key={stars} value={stars}>
                      {stars} star{stars > 1 ? "s" : ""}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Price per night">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.hotel.pricePerNight}
                  onChange={(event) =>
                    set("hotel", { ...form.hotel, pricePerNight: event.target.value })
                  }
                />
              </Field>
            </div>
            <Field label="Amenities" hint="comma separated" className="mt-4">
              <Input
                value={form.hotel.amenities}
                onChange={(event) =>
                  set("hotel", { ...form.hotel, amenities: event.target.value })
                }
                placeholder="Free Wi-Fi, Pool, Spa"
              />
            </Field>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Duration">
              <Input
                value={form.duration}
                onChange={(event) => set("duration", event.target.value)}
                placeholder="3 Days"
              />
            </Field>
            <Field label="Group size">
              <Input
                value={form.groupSize}
                onChange={(event) => set("groupSize", event.target.value)}
                placeholder="2–8"
              />
            </Field>
            <Field label="Difficulty">
              <Input
                value={form.difficulty}
                onChange={(event) => set("difficulty", event.target.value)}
                placeholder="Moderate"
              />
            </Field>
          </div>
        )}

        <Field label="Categories" hint="comma separated">
          <Input
            value={form.categories}
            onChange={(event) => set("categories", event.target.value)}
            placeholder="Parks & Wildlife, Cultural & Heritage"
          />
        </Field>

        <Field label="Highlights" hint="one per line">
          <Textarea
            rows={4}
            value={form.highlights}
            onChange={(event) => set("highlights", event.target.value)}
            placeholder={"Gorilla trekking permit included\nExpert naturalist guide"}
          />
        </Field>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Images</p>
          <p className="mb-3 text-xs leading-relaxed text-muted">
            The cover is the main photo shown on the website. If you add gallery images
            without a cover, the first one becomes the cover automatically.
          </p>

          <div className="rounded-xl border border-sand bg-white p-3">
            {form.image ? (
              <div className="relative mb-3 overflow-hidden rounded-lg">
                <img
                  src={form.image}
                  alt="Cover"
                  className="h-40 w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.src = "/images/img_placeholder.png";
                  }}
                />
                <button
                  type="button"
                  onClick={removeCover}
                  className="absolute right-2 top-2 rounded-full bg-brand/80 p-1 text-white hover:bg-brand"
                  aria-label="Remove cover"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <p className="mb-3 text-sm text-muted">No cover image selected.</p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gold/50 px-3 py-2 text-xs font-semibold text-gold hover:bg-gold-pale">
                <ImagePlus size={14} />
                {uploading ? "Uploading…" : "Upload cover"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  className="hidden"
                  disabled={uploading}
                  onChange={(event) => {
                    uploadImages(event.target.files, true);
                    event.target.value = "";
                  }}
                />
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-brand/30 px-3 py-2 text-xs font-semibold text-brand hover:bg-sand/50">
                <ImagePlus size={14} />
                Add gallery images
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  multiple
                  className="hidden"
                  disabled={uploading}
                  onChange={(event) => {
                    uploadImages(event.target.files, false);
                    event.target.value = "";
                  }}
                />
              </label>
            </div>

            {uploading ? (
              <p className="mt-2 text-xs font-medium text-gold" role="status">
                Uploading your image. Keep this form open until it finishes.
              </p>
            ) : null}

            <div className="mt-3 flex gap-2">
              <Input
                value={form.image}
                onChange={(event) => set("image", event.target.value)}
                placeholder="Or paste a cover image URL"
              />
            </div>

            <div className="mt-3 flex gap-2">
              <Input
                value={galleryUrl}
                onChange={(event) => setGalleryUrl(event.target.value)}
                placeholder="Add gallery image URL"
              />
              <Button type="button" variant="outline" size="sm" onClick={addGalleryUrl}>
                Add
              </Button>
            </div>

            {form.gallery.length ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {form.gallery.map((url, index) => (
                  <div key={`${url}-${index}`} className="group relative overflow-hidden rounded-lg">
                    <img
                      src={url}
                      alt=""
                      className="h-20 w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src = "/images/img_placeholder.png";
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center gap-1 bg-brand/60 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => setCover(url)}
                        className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-brand"
                      >
                        Cover
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGallery(index)}
                        className="rounded bg-white/90 p-1 text-red-600"
                        aria-label="Remove image"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {!isHotel ? (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Itinerary</p>
              <Button type="button" variant="ghost" size="sm" onClick={addItinerary}>
                <Plus size={14} /> Add day
              </Button>
            </div>
            <div className="space-y-2">
              {form.itinerary.map((row, index) => (
                <div key={index} className="rounded-xl border border-sand bg-white p-3">
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="1"
                      value={row.day}
                      onChange={(event) => updateItinerary(index, "day", event.target.value)}
                      className="w-16"
                      aria-label="Day"
                    />
                    <Input
                      value={row.title}
                      onChange={(event) => updateItinerary(index, "title", event.target.value)}
                      placeholder="Day title"
                    />
                    <button
                      type="button"
                      onClick={() => removeItinerary(index)}
                      className="rounded p-2 text-muted hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove day"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <Textarea
                    rows={2}
                    value={row.desc}
                    onChange={(event) => updateItinerary(index, "desc", event.target.value)}
                    placeholder="Description"
                    className="mt-2"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <Field label="Reviews count">
          <Input
            type="number"
            min="0"
            value={form.reviews}
            onChange={(event) => set("reviews", event.target.value)}
          />
        </Field>
      </form>
    </Drawer>
  );
}
