import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useSEO } from "../utils/useSEO";
import { colors } from "../theme/colors";
import {
  IconMail,
  IconPhone,
  IconCopy,
} from "@tabler/icons-react";
import { SERVICES_LIST, SERVICES_COPY, PROMISE_CARDS } from "../api/datasets/servicesdata";
import { fetchListings } from "../api/APIHandler";
import PageHeader from "../components/PageHeader";
import ServiceCard from "../components/ServiceCard";
import { BookingModal } from "../components/BookingModal";
import { trackEvent } from "../utils/analytics";

// ─── Keyframe injection ───────────────────────────────────────────────────────
// Same light theme as AboutPage — cream / white sections, brand + gold accents.
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&family=Dancing+Script:wght@700&display=swap');

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .svc-card-wrap {
    animation: fadeUp 0.5s ease both;
  }
  .svc-card-inner {
    position: relative;
    background: #ffffff;
    border: 1px solid ${colors.sand};
    border-radius: 16px;
    padding: 32px 28px;
    height: 100%;
    cursor: default;
    transition: border-color 0.25s, transform 0.22s, box-shadow 0.25s;
  }
  .svc-card-inner:hover {
    border-color: ${colors.gold};
    transform: translateY(-4px);
    box-shadow: 0 12px 28px rgba(31, 61, 43, 0.08);
  }
  .svc-card-inner.primary {
    border-color: ${colors.gold};
    background: ${colors.cream};
  }

  .highlight-chip {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    border-radius: 6px;
    padding: 5px 8px;
    font-size: 13px;
    color: ${colors.textMuted};
    transition: background 0.2s, color 0.2s;
    cursor: default;
  }
  .highlight-chip:hover {
    background: ${colors.cream};
    color: ${colors.brand};
  }

  .contact-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    background: ${colors.jungle};
    color: #fff;
    border: none;
    padding: 15px 30px;
    border-radius: 12px;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    letter-spacing: 0.01em;
    transition: background 0.2s, transform 0.15s;
  }
  .contact-btn-primary:hover {
    background: ${colors.brand};
    transform: translateY(-2px);
  }

  .whatsapp-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(37,211,102,0.1);
    border: 1px solid rgba(37,211,102,0.4);
    color: #1f9d55;
    padding: 14px 22px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    text-decoration: none;
    transition: background 0.2s, border-color 0.2s;
  }
  .whatsapp-btn:hover {
    background: rgba(37,211,102,0.18);
    border-color: rgba(37,211,102,0.6);
  }

  .contact-meta-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: ${colors.textMuted};
    font-size: 13px;
    text-decoration: none;
    transition: color 0.18s;
    cursor: pointer;
    background: none;
    border: none;
    font-family: inherit;
    padding: 0;
  }
  .contact-meta-link:hover {
    color: ${colors.gold};
  }

  .svc-cta-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    border-radius: 9px;
    padding: 10px 18px;
    font-size: 13px;
    font-weight: 700;
    font-family: inherit;
    transition: background 0.2s, transform 0.15s;
  }

  @keyframes skelPulse { 0%,100% { opacity: 0.5 } 50% { opacity: 1 } }
  .hotel-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
  }
  @media (min-width: 700px) {
    .hotel-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 1000px) {
    .hotel-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  .hotel-skel {
    background: ${colors.sand};
    border-radius: 8px;
    animation: skelPulse 1.3s ease-in-out infinite;
  }
  .hotel-book {
    width: 100%;
    min-height: 46px;
    border: none;
    border-radius: 10px;
    background: ${colors.jungle};
    color: #fff;
    font-family: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    margin-top: 16px;
  }
  .hotel-book:hover { background: ${colors.brand}; }
`;

if (typeof document !== "undefined" && !document.getElementById("services-styles")) {
  const tag = document.createElement("style");
  tag.id = "services-styles";
  tag.textContent = STYLES;
  document.head.appendChild(tag);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const SectionLabel = ({ children }) => (
  <p
    style={{
      color: colors.gold,
      fontSize: 13,
      fontWeight: 700,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      marginBottom: 12,
    }}
  >
    {children}
  </p>
);

SectionLabel.propTypes = {
  children: PropTypes.node.isRequired,
};

/** Contact / CTA section — styled to match the About page's "Get in Touch" tone */
const ContactSection = ({ copy, prefillService }) => {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(copy.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <section
      style={{
        position: "relative",
        background: "#fff",
        borderRadius: 24,
        border: `1px solid ${colors.sand}`,
        padding: "clamp(32px, 5vw, 56px)",
        marginTop: 24,
        animation: "fadeUp 0.5s ease 0.15s both",
      }}
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 40,
          alignItems: "start",
        }}
        className="lg:grid-cols-[1fr_1fr]"
      >
        {/* Left — copy */}
        <div style={{ minWidth: 0 }}>
          <SectionLabel>{copy.contactLabel}</SectionLabel>

          <h2
            id="contact-heading"
            style={{
              fontFamily: "'Nunito', sans-serif",
              fontSize: "clamp(26px, 4vw, 40px)",
              fontWeight: 700,
              lineHeight: 1.15,
              color: colors.brand,
              margin: "0 0 18px",
            }}
          >
            {copy.contactHeadline.split(" ").slice(0, -2).join(" ")}{" "}
            <em
              style={{
                color: colors.gold,
                fontStyle: "italic",
                fontFamily: "'Dancing Script', cursive",
              }}
            >
              {copy.contactHeadline.split(" ").slice(-2).join(" ")}
            </em>
          </h2>

          <p
            style={{
              fontSize: 15.5,
              color: colors.textMuted,
              lineHeight: 1.8,
              margin: "0 0 32px",
              maxWidth: 420,
            }}
          >
            {copy.contactBody}
          </p>

          {/* CTA buttons */}
          <div
            style={{
              display: "flex",
              gap: 12,
              flexDirection: "column",
              marginBottom: 24,
              width: "100%",
            }}
            className="sm:flex-row"
          >
            <a
              href={`mailto:${copy.email}?subject=Trip Enquiry${prefillService ? ` – ${prefillService}` : ""
                }`}
              onClick={() =>
                trackEvent(
                  "Lead",
                  "Email",
                  "Services Page"
                )
              }
              className="contact-btn-primary"
              style={{ textDecoration: "none", width: "100%", justifyContent: "center" }}
            >
              <IconMail aria-hidden="true" className="h-[18px] w-[18px]" />
              {copy.contactCta}
            </a>

            <a
              href={copy.whatsapp}
              onClick={() =>
                trackEvent(
                  "Lead",
                  `Whatsapp Contact ${prefillService || "Services"}`,
                  "Services Page"
                )
              }
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-btn"
              style={{ width: "100%", justifyContent: "center" }}
            >
              <IconPhone aria-hidden="true" className="h-[17px] w-[17px]" />
              WhatsApp Us
            </a>
          </div>

          {/* Meta links */}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button className="contact-meta-link" onClick={copyEmail}>
              <IconCopy aria-hidden="true" className="h-[14px] w-[14px]" />
              {copied ? "Copied!" : copy.email}
            </button>

            <a href={`tel:${copy.phone}`} className="contact-meta-link" style={{ textDecoration: "none" }}>
              <IconPhone aria-hidden="true" className="h-[14px] w-[14px]" />
              {copy.phone}
            </a>
          </div>
        </div>

        {/* Right — promise cards */}
        <div style={{ display: "none", flexDirection: "column", gap: 12 }} className="lg:flex">
          {PROMISE_CARDS.map((card) => (
            <div
              key={card.title}
              style={{
                background: colors.cream,
                padding: "16px",
                borderRadius: "8px",
                border: `1px solid ${colors.sand}`,
              }}
            >
              <h3 style={{ color: colors.brand, fontSize: 16, fontWeight: 600, margin: "0 0 8px" }}>
                {card.title}
              </h3>
              <p style={{ color: colors.textMuted, fontSize: 14, lineHeight: 1.5 }}>
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

ContactSection.propTypes = {
  copy: PropTypes.object.isRequired,
  prefillService: PropTypes.string,
};

// ─── Stays from the admin listing library ─────────────────────────────────────

const PLACEHOLDER = "/images/img_placeholder.png";

const HotelSkeleton = () => (
  <div
    style={{
      background: "#fff",
      border: `1px solid ${colors.sand}`,
      borderRadius: 16,
      overflow: "hidden",
    }}
  >
    <div className="hotel-skel" style={{ height: 180, borderRadius: 0 }} />
    <div style={{ padding: 18 }}>
      <div className="hotel-skel" style={{ height: 12, width: "35%", marginBottom: 12 }} />
      <div className="hotel-skel" style={{ height: 20, width: "75%", marginBottom: 10 }} />
      <div className="hotel-skel" style={{ height: 12, width: "100%", marginBottom: 8 }} />
      <div className="hotel-skel" style={{ height: 12, width: "60%" }} />
      <div className="hotel-skel" style={{ height: 46, marginTop: 20, borderRadius: 10 }} />
    </div>
  </div>
);

const HotelCard = ({ hotel, onBook }) => {
  const gallery = Array.isArray(hotel.gallery) ? hotel.gallery : [];
  const cover = hotel.image || gallery[0] || PLACEHOLDER;

  return (
    <article
      style={{
        background: "#fff",
        border: `1px solid ${colors.sand}`,
        borderRadius: 16,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <img
        src={cover}
        alt={hotel.title}
        loading="lazy"
        onError={(event) => {
          if (event.currentTarget.dataset.fallback) return;
          event.currentTarget.dataset.fallback = "true";
          event.currentTarget.src = PLACEHOLDER;
        }}
        style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
      />
      <div style={{ padding: "18px 20px 20px", display: "flex", flexDirection: "column", flex: 1 }}>
        <p
          style={{
            margin: "0 0 6px",
            color: colors.gold,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {hotel.country || "Rwanda"}
        </p>
        <h3
          style={{
            fontFamily: "'Nunito', sans-serif",
            fontSize: 18,
            color: colors.brand,
            margin: "0 0 8px",
          }}
        >
          {hotel.title}
        </h3>
        {hotel.subtitle ? (
          <p style={{ color: colors.textMuted, fontSize: 13.5, lineHeight: 1.6, margin: "0 0 12px" }}>
            {hotel.subtitle}
          </p>
        ) : null}
        <div style={{ marginTop: "auto", paddingTop: 10 }}>
          <span style={{ fontSize: 12, color: colors.textMuted }}>
            {hotel.price ? `From ${hotel.currency || "USD"} ${Number(hotel.price).toLocaleString()}` : "Ask us for a rate"}
            {hotel.duration ? ` · ${hotel.duration}` : ""}
          </span>
          <button type="button" className="hotel-book" onClick={() => onBook(hotel)}>
            Book this stay
          </button>
        </div>
      </div>
    </article>
  );
};

HotelCard.propTypes = {
  hotel: PropTypes.object.isRequired,
  onBook: PropTypes.func.isRequired,
};

// ─── ServicesPage ─────────────────────────────────────────────────────────────

/**
 * ServicesPage
 *
 * Service cards link directly to their public service page.
 */
export const ServicesPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const initialServiceId = state?.id ?? null;

  const [highlightedId, setHighlightedId] = useState(initialServiceId);
  const contactRef = useRef(null);
  const cardRefs = useRef({});

  const [hotels, setHotels] = useState([]);
  const [hotelsLoading, setHotelsLoading] = useState(true);
  const [hotelsError, setHotelsError] = useState("");
  const [bookingTarget, setBookingTarget] = useState(null);

  const visibleServices = SERVICES_LIST;

  useEffect(() => {
    let cancelled = false;

    async function loadHotels() {
      try {
        const data = await fetchListings({ type: "HOTEL" });
        if (!cancelled) setHotels(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) {
          setHotelsError("We could not load our stays just now. Please try again in a moment.");
        }
      } finally {
        if (!cancelled) setHotelsLoading(false);
      }
    }

    loadHotels();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBookStay = (hotel) => {
    trackEvent("Booking Intent", `Opened booking for ${hotel.title}`, "Services Page");
    setBookingTarget({
      id: hotel.id,
      title: hotel.title,
      price: Number(hotel.price) || 0,
      currency: hotel.currency || "USD",
      duration: hotel.duration || "Flexible",
      country: hotel.country || "Rwanda",
      difficulty: hotel.difficulty || "Not set",
      serviceLabel: "Hotel Bookings",
    });
  };

  useSEO({
    title: "Our Services | Safaris, Transfers & More | Rwanda Noble Tours & Travel",
    description:
      "Explore guided safaris, car hire, airport transfers, accommodation and visa support across East Africa.",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Services", url: "/services" },
    ],
  });

  const handleContact = (serviceId) => {
    const service = SERVICES_LIST.find((item) => item.id === serviceId);
    trackEvent(
      "Lead",
      `Explore ${service?.name ?? serviceId}`,
      "Service Page"
    );
    navigate(`/services/${serviceId}`);
  };

  useEffect(() => {
    if (!initialServiceId) return;
    const el = cardRefs.current[initialServiceId];
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
    const timer = setTimeout(() => setHighlightedId(null), 2200);
    return () => clearTimeout(timer);
  }, [initialServiceId]);

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", background: colors.cream }}>
      <PageHeader title={'Our Services'} breadcrumb={
        <span>
          <a href="/">Home</a> / <span>Services</span>
        </span>
      } />

      <main style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
        {/* Intro strip — mirrors the About page's cream-toned story section */}
        <section style={{ background: colors.cream, padding: "40px 24px 8px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
            <SectionLabel>What We Offer</SectionLabel>
            <h1
              style={{
                fontSize: "clamp(28px, 4.5vw, 44px)",
                color: colors.brand,
                fontFamily: "'Nunito', sans-serif",
                fontWeight: 700,
                margin: "0 0 14px",
              }}
            >
              Guides, cars and rooms
            </h1>
            <p className="hide-on-small"
              style={{
                color: colors.textMuted,
                fontSize: 15.5,
                lineHeight: 1.8,
                maxWidth: 640,
                margin: "0 auto",
              }}
            >
              From a gorilla trek to an airport pickup, one team handles the plan. You get a
              guide who lives here and a price written down before you commit.
            </p>
          </div>
        </section>

        {/* Services grid — white section, matching the About page's "Core Values" block */}
        <section style={{ background: "#fff", padding: "56px 24px 80px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: 24,
              }}
              role="list"
              aria-label="Services list"
            >
              {visibleServices.map((service, i) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  index={i}
                  onContact={handleContact}
                  highlighted={highlightedId === service.id}
                  cardRef={(el) => {
                    cardRefs.current[service.id] = el;
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Stays on offer, straight from the admin listing library */}
        <section style={{ background: colors.cream, padding: "20px 24px 72px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <SectionLabel>Where you can stay</SectionLabel>
            <h2
              style={{
                fontFamily: "'Nunito', sans-serif",
                fontSize: "clamp(24px, 3.5vw, 34px)",
                color: colors.brand,
                margin: "0 0 10px",
              }}
            >
              Rooms and lodges we book
            </h2>
            <p
              style={{
                color: colors.textMuted,
                fontSize: 15,
                lineHeight: 1.7,
                maxWidth: 620,
                margin: "0 0 28px",
              }}
            >
              These are places our team has stayed in and can recommend. Pick one and tell us
              your dates. We will check the rate and confirm the room.
            </p>

            {hotelsLoading ? (
              <div className="hotel-grid">
                {[0, 1, 2].map((n) => (
                  <HotelSkeleton key={n} />
                ))}
              </div>
            ) : hotelsError ? (
              <div
                style={{
                  background: "#fff",
                  border: `1px solid ${colors.sand}`,
                  borderRadius: 16,
                  padding: 28,
                  color: colors.textMuted,
                }}
              >
                <p style={{ margin: "0 0 8px", fontWeight: 700, color: colors.brand }}>
                  {hotelsError}
                </p>
                <p style={{ margin: 0, fontSize: 14 }}>
                  In the meantime, send us a message and we will send you our current list.
                </p>
              </div>
            ) : hotels.length === 0 ? (
              <div
                style={{
                  background: "#fff",
                  border: `1px solid ${colors.sand}`,
                  borderRadius: 16,
                  padding: 28,
                  color: colors.textMuted,
                  fontSize: 14.5,
                  lineHeight: 1.7,
                }}
              >
                We are adding new properties all the time. Tell us where you want to stay and
                your budget, and we will find a room for you.
              </div>
            ) : (
              <div className="hotel-grid">
                {hotels.map((hotel) => (
                  <HotelCard key={hotel.id} hotel={hotel} onBook={handleBookStay} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Contact section — cream section, white card, matching About page's tone */}
        <section style={{ background: colors.cream, padding: "0 24px 80px" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }} ref={contactRef}>
            <ContactSection copy={SERVICES_COPY} />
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
};

export default ServicesPage;