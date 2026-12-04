import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PropTypes from "prop-types";
import { useSEO, buildServiceSchema } from "../utils/useSEO";
import { colors } from "../theme/colors";
import { fetchListings } from "../api/APIHandler";
import {
  getServiceBySlug,
  SERVICE_PAGE_COPY,
  SERVICES_COPY,
} from "../api/datasets/servicesdata";
import PageHeader from "../components/PageHeader";
import { BookingModal } from "../components/BookingModal";
import { Spinner } from "../components/Spinner";
import { trackEvent } from "../utils/analytics";

const PLACEHOLDER = "/images/img_placeholder.png";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  .sdp-intro {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    align-items: start;
  }
  @media (min-width: 900px) {
    .sdp-intro { grid-template-columns: 1.4fr 1fr; gap: 40px; }
  }

  .sdp-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
  }
  @media (min-width: 700px) {
    .sdp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 1080px) {
    .sdp-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .sdp-grid-single {
    max-width: 380px;
    margin: 0 auto;
    grid-template-columns: 1fr;
  }

  .sdp-card {
    display: flex;
    flex-direction: column;
    background: #fff;
    border: 1px solid ${colors.sand};
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 4px 18px rgba(22, 48, 42, 0.05);
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    height: 100%;
  }
  .sdp-card:hover {
    transform: translateY(-4px);
    border-color: ${colors.gold};
    box-shadow: 0 16px 34px rgba(22, 48, 42, 0.12);
  }

  .sdp-media {
    position: relative;
    aspect-ratio: 4 / 3;
    background: ${colors.sand}66;
    overflow: hidden;
  }
  .sdp-cover {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }
  .sdp-card:hover .sdp-cover { transform: scale(1.04); }
  .sdp-media::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(0,0,0,0.34) 0%, transparent 42%);
    pointer-events: none;
  }
  .sdp-badge,
  .sdp-country {
    position: absolute;
    top: 10px;
    z-index: 1;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    padding: 4px 10px;
    border-radius: 99px;
    backdrop-filter: blur(5px);
  }
  .sdp-badge {
    left: 10px;
    background: ${colors.gold};
    color: #fff;
    text-transform: uppercase;
  }
  .sdp-country {
    right: 10px;
    background: rgba(0, 0, 0, 0.45);
    color: #fff;
  }

  .sdp-thumbs {
    display: flex;
    gap: 6px;
    padding: 8px 10px 0;
    background: #fff;
  }
  .sdp-thumb {
    width: 52px;
    height: 40px;
    flex-shrink: 0;
    padding: 0;
    border: 2px solid transparent;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    background: ${colors.sand};
    transition: border-color 0.18s ease, transform 0.18s ease;
  }
  .sdp-thumb:hover { transform: translateY(-1px); }
  .sdp-thumb.is-active { border-color: ${colors.gold}; }
  .sdp-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .sdp-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    padding: 14px 16px 16px;
  }
  .sdp-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 10px;
  }
  .sdp-pill {
    font-size: 11px;
    color: ${colors.textMuted};
    background: ${colors.cream};
    border: 1px solid ${colors.sand};
    border-radius: 99px;
    padding: 3px 9px;
    white-space: nowrap;
  }
  .sdp-highlights {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .sdp-highlights li {
    display: flex;
    gap: 7px;
    font-size: 12.5px;
    line-height: 1.45;
    color: ${colors.textMuted};
  }
  .sdp-highlights li::before {
    content: "✓";
    color: ${colors.jungle};
    font-weight: 700;
    flex-shrink: 0;
  }

  .sdp-book {
    margin-top: 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 12px 18px;
    border: none;
    border-radius: 10px;
    background: ${colors.jungle};
    color: #fff;
    font-family: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.2s ease, transform 0.15s ease;
  }
  .sdp-book:hover {
    background: ${colors.brand};
    transform: translateY(-1px);
  }

  .sdp-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 13px 22px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    font-family: inherit;
    text-decoration: none;
    transition: transform 0.15s ease, background 0.2s ease;
  }
  .sdp-cta:hover { transform: translateY(-1px); }
  .sdp-cta-primary { background: ${colors.jungle}; color: #fff; }
  .sdp-cta-primary:hover { background: ${colors.brand}; }
  .sdp-cta-whatsapp {
    background: rgba(37, 211, 102, 0.12);
    border: 1px solid rgba(37, 211, 102, 0.42);
    color: #1f9d55;
  }
  .sdp-cta-whatsapp:hover { background: rgba(37, 211, 102, 0.2); }
`;

if (typeof document !== "undefined" && !document.getElementById("service-detail-styles")) {
  const tag = document.createElement("style");
  tag.id = "service-detail-styles";
  tag.textContent = STYLES;
  document.head.appendChild(tag);
}

function formatPrice(price, currency) {
  const amount = Number(price) || 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency || "USD"} ${amount.toLocaleString()}`;
  }
}

function listingImages(listing) {
  const all = [listing.image, ...(listing.gallery || [])].filter(Boolean);
  return Array.from(new Set(all));
}

function ListingCard({ listing, service, onBook }) {
  const images = useMemo(() => listingImages(listing), [listing]);
  const [activeImage, setActiveImage] = useState(0);

  const cover = images[activeImage] || PLACEHOLDER;
  const amenities = Array.isArray(listing.extra?.amenities)
    ? listing.extra.amenities
    : [];
  const highlights = (listing.highlights || []).slice(0, 4);

  return (
    <article className="sdp-card">
      <div className="sdp-media">
        <img
          className="sdp-cover"
          src={cover}
          alt={listing.title}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            if (event.currentTarget.dataset.fallback) return;
            event.currentTarget.dataset.fallback = "true";
            event.currentTarget.src = PLACEHOLDER;
          }}
        />
        {listing.badge ? <span className="sdp-badge">{listing.badge}</span> : null}
        <span className="sdp-country">{listing.country || "East Africa"}</span>
      </div>

      {images.length > 1 ? (
        <div className="sdp-thumbs" aria-label="More photos">
          {images.slice(0, 4).map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              className={`sdp-thumb${activeImage === index ? " is-active" : ""}`}
              onClick={() => setActiveImage(index)}
              aria-label={`Show photo ${index + 1} of ${listing.title}`}
            >
              <img src={url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="sdp-body">
        {listing.categories?.length ? (
          <p
            style={{
              margin: 0,
              color: colors.gold,
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {listing.categories.slice(0, 3).join(" · ")}
          </p>
        ) : null}

        <h3
          style={{
            margin: "5px 0 6px",
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 18,
            fontWeight: 800,
            lineHeight: 1.25,
            color: colors.brand,
          }}
        >
          {listing.title}
        </h3>

        {listing.subtitle ? (
          <p
            style={{
              margin: 0,
              color: colors.textMuted,
              fontSize: 13,
              lineHeight: 1.55,
            }}
          >
            {listing.subtitle}
          </p>
        ) : null}

        <div className="sdp-meta">
          {listing.duration ? <span className="sdp-pill">{listing.duration}</span> : null}
          {listing.groupSize ? (
            <span className="sdp-pill">Up to {listing.groupSize} guests</span>
          ) : null}
          {listing.difficulty ? (
            <span className="sdp-pill">{listing.difficulty}</span>
          ) : null}
          {listing.extra?.stars ? (
            <span className="sdp-pill">{listing.extra.stars}-star stay</span>
          ) : null}
        </div>

        {highlights.length ? (
          <ul className="sdp-highlights">
            {highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        ) : null}

        {amenities.length ? (
          <p
            style={{
              margin: "10px 0 0",
              fontSize: 12,
              lineHeight: 1.5,
              color: colors.textMuted,
            }}
          >
            <strong style={{ color: colors.brand }}>Amenities:</strong>{" "}
            {amenities.slice(0, 5).join(", ")}
          </p>
        ) : null}

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 10,
            marginTop: "auto",
            paddingTop: 16,
          }}
        >
          <div>
            <span
              style={{
                display: "block",
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: colors.textMuted,
              }}
            >
              From
            </span>
            <strong
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 21,
                color: colors.brand,
              }}
            >
              {formatPrice(listing.price, listing.currency)}
            </strong>
          </div>
          {listing.rating ? (
            <span style={{ fontSize: 13, fontWeight: 700, color: colors.gold }}>
              ★ {Number(listing.rating).toFixed(1)}
              {listing.reviews ? (
                <span style={{ color: colors.textMuted, fontWeight: 500 }}>
                  {" "}
                  ({listing.reviews})
                </span>
              ) : null}
            </span>
          ) : null}
        </div>

        <button type="button" className="sdp-book" onClick={() => onBook(listing)}>
          {SERVICE_PAGE_COPY[service.id]?.bookLabel || "Book now"}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}

ListingCard.propTypes = {
  listing: PropTypes.object.isRequired,
  service: PropTypes.object.isRequired,
  onBook: PropTypes.func.isRequired,
};

function EmptyState({ service, copy }) {
  const whatsapp = `${SERVICES_COPY.whatsapp}?text=${encodeURIComponent(
    `Hello Rwanda Noble Tours, ${copy.inquiry || "I would like more information"}.`
  )}`;

  return (
    <div
      style={{
        background: "#fff",
        border: `1px solid ${colors.sand}`,
        borderRadius: 20,
        padding: "clamp(28px, 5vw, 48px)",
        textAlign: "center",
        maxWidth: 620,
        margin: "0 auto",
      }}
    >
      <span style={{ fontSize: 40, display: "block", marginBottom: 10 }} aria-hidden="true">
        🧭
      </span>
      <h2
        style={{
          margin: "0 0 10px",
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: "clamp(20px, 3vw, 26px)",
          color: colors.brand,
        }}
      >
        {copy.emptyTitle || `${service.name} coming soon`}
      </h2>
      <p
        style={{
          margin: "0 auto 22px",
          maxWidth: 440,
          fontSize: 14.5,
          lineHeight: 1.7,
          color: colors.textMuted,
        }}
      >
        {copy.emptyBody ||
          "Our team can arrange this for you directly. Send us a message and we will reply within 24 hours."}
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
        <a href={`mailto:${SERVICES_COPY.email}`} className="sdp-cta sdp-cta-primary">
          {copy.cta || "Get in touch"}
        </a>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="sdp-cta sdp-cta-whatsapp"
        >
          WhatsApp us
        </a>
      </div>
    </div>
  );
}

EmptyState.propTypes = {
  service: PropTypes.object.isRequired,
  copy: PropTypes.object.isRequired,
};

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);
  const copy = SERVICE_PAGE_COPY[slug] || {};

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingTarget, setBookingTarget] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!service) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const data = await fetchListings({ service: slug });
        if (!cancelled) setListings(Array.isArray(data) ? data : []);
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message || "Could not load listings.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug, service]);

  useSEO({
    title: service
      ? `${service.name} | Rwanda Noble Tours & Travel`
      : "Service not found | Rwanda Noble Tours & Travel",
    description: service?.description,
    schemas: service ? [buildServiceSchema(service)] : [],
    breadcrumbs: service
      ? [
          { name: "Home", url: "/" },
          { name: "Services", url: "/services" },
          { name: service.name, url: `/services/${service.id}` },
        ]
      : [],
  });

  if (!service) {
    return (
      <div
        style={{
          paddingTop: 68,
          minHeight: "70vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          background: colors.cream,
          textAlign: "center",
          paddingLeft: 20,
          paddingRight: 20,
        }}
      >
        <span style={{ fontSize: 46 }} aria-hidden="true">
          🧭
        </span>
        <h1
          style={{
            margin: 0,
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 26,
            color: colors.brand,
          }}
        >
          Service not found
        </h1>
        <p style={{ margin: 0, color: colors.textMuted }}>
          The service you are looking for does not exist.
        </p>
        <Link
          to="/services"
          className="sdp-cta sdp-cta-primary"
          style={{ marginTop: 6 }}
        >
          Back to all services
        </Link>
      </div>
    );
  }

  const handleBook = (listing) => {
    trackEvent("Booking Intent", `Opened booking for ${listing.title}`, service.name);
    setBookingTarget({
      id: listing.id,
      title: listing.title,
      price: Number(listing.price) || 0,
      currency: listing.currency || "USD",
      duration: listing.duration || "Flexible",
      country: listing.country || "Rwanda",
      difficulty: listing.difficulty || "Not set",
      serviceLabel: service.name,
    });
  };

  const whatsapp = `${SERVICES_COPY.whatsapp}?text=${encodeURIComponent(
    `Hello Rwanda Noble Tours, ${copy.inquiry || `I am interested in ${service.name}`}.`
  )}`;

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", background: colors.cream }}>
      <PageHeader
        title={service.name}
        breadcrumb={
          <span>
            <Link to="/" style={{ color: "inherit" }}>
              Home
            </Link>{" "}
            /{" "}
            <Link to="/services" style={{ color: "inherit" }}>
              Services
            </Link>{" "}
            / <span>{service.name}</span>
          </span>
        }
      />

      <main style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
        <section style={{ background: colors.cream, padding: "40px 24px 8px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div className="sdp-intro">
              <div>
                <p
                  style={{
                    margin: "0 0 10px",
                    color: colors.gold,
                    fontSize: 12.5,
                    fontWeight: 800,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  {copy.eyebrow || service.tagline}
                </p>
                <h2
                  style={{
                    margin: "0 0 14px",
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: "clamp(24px, 4vw, 38px)",
                    fontWeight: 800,
                    lineHeight: 1.15,
                    color: colors.brand,
                  }}
                >
                  {copy.heading || service.name}
                </h2>
                <p
                  style={{
                    margin: 0,
                    maxWidth: 640,
                    fontSize: 15,
                    lineHeight: 1.8,
                    color: colors.textMuted,
                  }}
                >
                  {copy.intro || service.description}
                </p>
              </div>

              <div
                style={{
                  background: "#fff",
                  border: `1px solid ${colors.sand}`,
                  borderRadius: 16,
                  padding: "18px 20px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 10px",
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: colors.gold,
                  }}
                >
                  What is included
                </p>
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    gap: 7,
                  }}
                >
                  {(service.highlights || []).slice(0, 5).map((highlight) => (
                    <li
                      key={highlight}
                      style={{
                        display: "flex",
                        gap: 8,
                        fontSize: 13,
                        lineHeight: 1.45,
                        color: colors.textMuted,
                      }}
                    >
                      <span style={{ color: colors.jungle, fontWeight: 800 }}>✓</span>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section style={{ background: "#fff", padding: "48px 24px 72px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
                marginBottom: 24,
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "clamp(20px, 3vw, 28px)",
                  color: colors.brand,
                }}
              >
                Available {service.name.toLowerCase()}
              </h2>
              {!loading && !error ? (
                <span style={{ fontSize: 13, color: colors.textMuted }}>
                  {listings.length} {listings.length === 1 ? "option" : "options"}
                </span>
              ) : null}
            </div>

            {loading ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
                <Spinner />
              </div>
            ) : error ? (
              <div
                style={{
                  background: colors.cream,
                  border: `1px solid ${colors.sand}`,
                  borderRadius: 14,
                  padding: 24,
                  textAlign: "center",
                  color: colors.textMuted,
                }}
              >
                <p style={{ margin: "0 0 6px", fontWeight: 700, color: colors.brand }}>
                  We could not load these listings.
                </p>
                <p style={{ margin: 0, fontSize: 14 }}>{error}</p>
              </div>
            ) : listings.length === 0 ? (
              <EmptyState service={service} copy={copy} />
            ) : (
              <div className={`sdp-grid${listings.length === 1 ? " sdp-grid-single" : ""}`}>
                {listings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    service={service}
                    onBook={handleBook}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section style={{ background: colors.cream, padding: "0 24px 80px" }}>
          <div
            style={{
              maxWidth: 1100,
              margin: "0 auto",
              background: colors.jungle,
              borderRadius: 20,
              padding: "clamp(26px, 4vw, 42px)",
              display: "flex",
              gap: 20,
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <h2
                style={{
                  margin: "0 0 8px",
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "clamp(20px, 3vw, 28px)",
                  color: "#fff",
                }}
              >
                Need something tailor-made?
              </h2>
              <p
                style={{
                  margin: 0,
                  maxWidth: 520,
                  fontSize: 14,
                  lineHeight: 1.7,
                  color: "rgba(255,255,255,0.78)",
                }}
              >
                Tell us your dates, group and budget. Our team will put together a
                {` ${service.name.toLowerCase()} `}plan that fits you.
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a
                href={`mailto:${SERVICES_COPY.email}?subject=${encodeURIComponent(
                  `${service.name} enquiry`
                )}`}
                className="sdp-cta sdp-cta-primary"
                style={{ background: "#fff", color: colors.brand }}
              >
                Email our team
              </a>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="sdp-cta sdp-cta-whatsapp"
                style={{ background: "rgba(255,255,255,0.12)", color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
              >
                WhatsApp us
              </a>
            </div>
          </div>
        </section>
      </main>

      {bookingTarget ? (
        <BookingModal
          trip={bookingTarget}
          isOpen
          onClose={() => setBookingTarget(null)}
        />
      ) : null}
    </div>
  );
}
