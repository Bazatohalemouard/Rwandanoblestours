import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useSEO } from "../utils/useSEO";
import { colors } from "../theme/colors";
import { IconMail, IconPhone, IconCopy } from "@tabler/icons-react";
import { SERVICES_LIST, SERVICES_COPY, PROMISE_CARDS } from "../api/datasets/servicesdata";
import { fetchListings } from "../api/APIHandler";
import PageHeader from "../components/PageHeader";
import ServiceCard from "../components/ServiceCard";
import { BookingModal } from "../components/BookingModal";
import { trackEvent } from "../utils/analytics";

// ─── Styles ───────────────────────────────────────────────────────────────────
// One palette, one type pairing. The page should read like a small hotel
// brochure, not a dashboard.
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  @keyframes svcFadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .svc-shell {
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 24px;
  }

  .svc-eyebrow {
    margin: 0 0 12px;
    color: ${colors.gold};
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .svc-h1 {
    margin: 0;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: clamp(32px, 5vw, 54px);
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: -0.015em;
    color: ${colors.brand};
  }

  .svc-h1 em {
    font-style: italic;
    color: ${colors.gold};
  }

  .svc-lede {
    margin: 0;
    color: ${colors.textMuted};
    font-size: 16px;
    line-height: 1.8;
    max-width: 46ch;
  }

  .svc-note {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    margin: 22px 0 0;
    padding: 0;
    list-style: none;
    color: ${colors.brand};
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .svc-note li {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .svc-note li + li::before {
    content: "";
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: ${colors.gold};
  }

  .svc-intro {
    background: ${colors.cream};
    padding: 64px 0 56px;
  }

  .svc-intro-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    align-items: end;
  }

  .svc-list-section {
    background: #fff;
    padding: 64px 0 80px;
  }

  .svc-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 26px;
  }

  .svc-card {
    display: flex;
    flex-direction: column;
    background: #fff;
    border: 1px solid ${colors.sand};
    border-radius: 14px;
    overflow: hidden;
    animation: svcFadeUp 0.5s ease both;
    transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
  }

  .svc-card:hover {
    border-color: ${colors.gold};
    transform: translateY(-3px);
    box-shadow: 0 16px 32px rgba(61, 31, 31, 0.08);
  }

  .svc-card.is-highlighted {
    border-color: ${colors.gold};
    box-shadow: 0 0 0 3px rgba(200, 146, 42, 0.16);
  }

  .svc-card-media {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    padding: 0;
    border: 0;
    background: ${colors.sand};
    overflow: hidden;
    cursor: pointer;
  }

  .svc-card-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.6s ease;
  }

  .svc-card:hover .svc-card-media img {
    transform: scale(1.04);
  }

  .svc-card-index {
    position: absolute;
    top: 14px;
    left: 14px;
    padding: 5px 8px;
    border-radius: 4px;
    background: rgba(22, 48, 42, 0.82);
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.16em;
  }

  .svc-card-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    padding: 22px 22px 24px;
  }

  .svc-card-tagline {
    margin: 0 0 6px;
    color: ${colors.gold};
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .svc-card-title {
    margin: 0 0 10px;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 23px;
    font-weight: 600;
    line-height: 1.2;
    color: ${colors.brand};
  }

  .svc-card-title button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .svc-card-desc {
    margin: 0 0 16px;
    color: ${colors.textMuted};
    font-size: 14px;
    line-height: 1.7;
  }

  .svc-card-points {
    display: grid;
    gap: 7px;
    margin: 0 0 20px;
    padding: 0;
    list-style: none;
  }

  .svc-card-points li {
    position: relative;
    padding-left: 15px;
    color: #4a4038;
    font-size: 13px;
    line-height: 1.5;
  }

  .svc-card-points li::before {
    content: "";
    position: absolute;
    top: 0.55em;
    left: 0;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: ${colors.gold};
  }

  .svc-card-link {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    align-self: flex-start;
    margin-top: auto;
    padding: 0 0 3px;
    border: 0;
    border-bottom: 1px solid transparent;
    background: none;
    color: ${colors.jungle};
    font-family: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    transition: color 0.2s ease, border-color 0.2s ease;
  }

  .svc-card-link:hover {
    color: ${colors.brand};
    border-bottom-color: ${colors.gold};
  }

  .svc-steps {
    background: ${colors.cream};
    padding: 64px 0;
    border-top: 1px solid ${colors.sand};
    border-bottom: 1px solid ${colors.sand};
  }

  .svc-steps-head {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
    margin-bottom: 34px;
  }

  .svc-h2 {
    margin: 0;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: clamp(26px, 3.6vw, 38px);
    font-weight: 600;
    line-height: 1.15;
    color: ${colors.brand};
  }

  .svc-steps-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 22px;
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
  }

  .svc-step {
    padding-top: 18px;
    border-top: 1px solid ${colors.sand};
  }

  .svc-step span {
    display: block;
    margin-bottom: 10px;
    color: ${colors.gold};
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.16em;
  }

  .svc-step h3 {
    margin: 0 0 8px;
    color: ${colors.brand};
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 20px;
    font-weight: 600;
  }

  .svc-step p {
    margin: 0;
    color: ${colors.textMuted};
    font-size: 14px;
    line-height: 1.7;
  }

  .svc-stays {
    background: ${colors.cream};
    padding: 64px 0 76px;
  }

  .svc-stays-head {
    margin-bottom: 28px;
  }

  .svc-stays-lede {
    max-width: 60ch;
    margin: 10px 0 0;
    color: ${colors.textMuted};
    font-size: 15px;
    line-height: 1.7;
  }

  .stay-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .stay-card {
    display: flex;
    flex-direction: column;
    background: #fff;
    border: 1px solid ${colors.sand};
    border-radius: 12px;
    overflow: hidden;
    transition: border-color 0.2s ease, transform 0.2s ease;
  }

  .stay-card:hover {
    border-color: ${colors.gold};
    transform: translateY(-2px);
  }

  .stay-card img {
    width: 100%;
    height: 170px;
    object-fit: cover;
    display: block;
  }

  .stay-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    padding: 18px 18px 20px;
  }

  .stay-country {
    margin: 0 0 6px;
    color: ${colors.gold};
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .stay-title {
    margin: 0 0 8px;
    color: ${colors.brand};
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.25;
  }

  .stay-desc {
    margin: 0 0 16px;
    color: ${colors.textMuted};
    font-size: 13px;
    line-height: 1.6;
  }

  .stay-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
    padding-top: 14px;
    border-top: 1px solid ${colors.sand};
  }

  .stay-price {
    color: ${colors.brand};
    font-size: 12.5px;
    font-weight: 600;
  }

  .stay-link {
    padding: 0;
    border: 0;
    border-bottom: 1px solid transparent;
    background: none;
    color: ${colors.jungle};
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: border-color 0.2s ease, color 0.2s ease;
  }

  .stay-link:hover {
    color: ${colors.brand};
    border-bottom-color: ${colors.gold};
  }

  .stay-skel {
    height: 170px;
    background: ${colors.sand};
    animation: svcPulse 1.3s ease-in-out infinite;
  }

  @keyframes svcPulse {
    0%, 100% { opacity: 0.55; }
    50% { opacity: 1; }
  }

  .svc-contact {
    background: ${colors.jungle};
    padding: 64px 0 72px;
    color: #fff;
  }

  .svc-contact-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .svc-contact .svc-eyebrow {
    color: ${colors.goldLight};
  }

  .svc-contact .svc-h2 {
    color: #fff;
  }

  .svc-contact-body {
    max-width: 46ch;
    margin: 14px 0 28px;
    color: rgba(255, 255, 255, 0.76);
    font-size: 15px;
    line-height: 1.8;
  }

  .svc-contact-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .svc-btn-gold,
  .svc-btn-ghost {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 46px;
    padding: 12px 22px;
    border-radius: 8px;
    font-family: inherit;
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: background 0.2s ease, border-color 0.2s ease, transform 0.15s ease;
  }

  .svc-btn-gold {
    border: 1px solid ${colors.gold};
    background: ${colors.gold};
    color: #fff;
  }

  .svc-btn-gold:hover {
    background: ${colors.goldLight};
    border-color: ${colors.goldLight};
    transform: translateY(-1px);
  }

  .svc-btn-ghost {
    border: 1px solid rgba(255, 255, 255, 0.35);
    background: transparent;
    color: #fff;
  }

  .svc-btn-ghost:hover {
    border-color: rgba(255, 255, 255, 0.7);
    background: rgba(255, 255, 255, 0.06);
  }

  .svc-contact-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    margin-top: 20px;
  }

  .svc-meta-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 0;
    border: 0;
    background: none;
    color: rgba(255, 255, 255, 0.66);
    font-family: inherit;
    font-size: 12.5px;
    text-decoration: none;
    cursor: pointer;
    transition: color 0.18s ease;
  }

  .svc-meta-btn:hover {
    color: ${colors.goldLight};
  }

  .svc-promises {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .svc-promise {
    padding: 16px 0 0;
    border-top: 1px solid rgba(255, 255, 255, 0.16);
  }

  .svc-promise h3 {
    margin: 0 0 6px;
    color: #fff;
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 18px;
    font-weight: 600;
  }

  .svc-promise p {
    margin: 0;
    color: rgba(255, 255, 255, 0.62);
    font-size: 13px;
    line-height: 1.6;
  }

  @media (min-width: 640px) {
    .svc-intro-grid { grid-template-columns: 1.1fr 0.9fr; gap: 48px; }
    .svc-contact-actions { flex-direction: row; }
    .svc-promises { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .stay-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @media (min-width: 900px) {
    .svc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 30px; }
    .svc-steps-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; }
    .stay-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .svc-contact-grid { grid-template-columns: 1.15fr 0.85fr; gap: 64px; }
    .svc-promises { grid-template-columns: 1fr; }
  }

  @media (min-width: 1120px) {
    .svc-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

if (typeof document !== "undefined" && !document.getElementById("services-styles")) {
  const tag = document.createElement("style");
  tag.id = "services-styles";
  tag.textContent = STYLES;
  document.head.appendChild(tag);
}

const PLACEHOLDER = "/images/img_placeholder.png";

const SectionLabel = ({ children }) => <p className="svc-eyebrow">{children}</p>;

SectionLabel.propTypes = {
  children: PropTypes.node.isRequired,
};

const HotelCard = ({ hotel, onBook }) => {
  const gallery = Array.isArray(hotel.gallery) ? hotel.gallery : [];
  const cover = hotel.image || gallery[0] || PLACEHOLDER;

  return (
    <article className="stay-card">
      <img
        src={cover}
        alt={hotel.title}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = PLACEHOLDER;
        }}
      />
      <div className="stay-body">
        <p className="stay-country">{hotel.country || "Rwanda"}</p>
        <h3 className="stay-title">{hotel.title}</h3>
        {hotel.subtitle ? <p className="stay-desc">{hotel.subtitle}</p> : null}
        <div className="stay-foot">
          <span className="stay-price">
            {hotel.price
              ? `From ${hotel.currency || "USD"} ${Number(hotel.price).toLocaleString()}`
              : "Ask us for a rate"}
            {hotel.duration ? ` · ${hotel.duration}` : ""}
          </span>
          <button type="button" className="stay-link" onClick={() => onBook(hotel)}>
            Check dates →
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

const HotelSkeleton = () => (
  <div className="stay-card" aria-hidden="true">
    <div className="stay-skel" />
    <div className="stay-body">
      <div className="stay-skel" style={{ height: 10, width: "35%", marginBottom: 12 }} />
      <div className="stay-skel" style={{ height: 18, width: "75%", marginBottom: 10 }} />
      <div className="stay-skel" style={{ height: 10, width: "100%", marginBottom: 8 }} />
      <div className="stay-skel" style={{ height: 10, width: "60%" }} />
    </div>
  </div>
);

export const ServicesPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const initialServiceId = state?.id ?? null;

  const [highlightedId, setHighlightedId] = useState(initialServiceId);
  const [copied, setCopied] = useState(false);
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
    title: "Services | Car hire, transfers and tours in Rwanda | Rwanda Noble Tours",
    description:
      "Car rental, airport transfers, private drivers, hotel bookings and guided tours in Kigali and across Rwanda. One team, one written quote.",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Services", url: "/services" },
    ],
  });

  const handleContact = (serviceId) => {
    const service = SERVICES_LIST.find((item) => item.id === serviceId);
    trackEvent("Lead", `Explore ${service?.name ?? serviceId}`, "Service Page");
    navigate(`/services/${serviceId}`);
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(SERVICES_COPY.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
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
      <PageHeader
        title="Our Services"
        breadcrumb={
          <span>
            <a href="/">Home</a> / <span>Services</span>
          </span>
        }
      />

      <main style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
        {/* Intro */}
        <section className="svc-intro">
          <div className="svc-shell">
            <div className="svc-intro-grid">
              <div>
                <SectionLabel>{SERVICES_COPY.badge}</SectionLabel>
                <h1 className="svc-h1">
                  {SERVICES_COPY.headline} <em>{SERVICES_COPY.headlineEm}</em>
                </h1>
              </div>
              <div>
                <p className="svc-lede">{SERVICES_COPY.subheadline}</p>
                <ul className="svc-note">
                  <li>Based in Kigali</li>
                  <li>One written quote</li>
                  <li>Reply within one working day</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="svc-list-section">
          <div className="svc-shell">
            <div className="svc-grid" role="list" aria-label="Services list">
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

        {/* How it works */}
        <section className="svc-steps">
          <div className="svc-shell">
            <div className="svc-steps-head">
              <SectionLabel>How it works</SectionLabel>
              <h2 className="svc-h2">Three messages, then you are booked.</h2>
            </div>
            <ol className="svc-steps-grid">
              <li className="svc-step">
                <span>01</span>
                <h3>Tell us the dates</h3>
                <p>
                  Send your dates, how many are travelling and the places you want to see. A
                  short message is enough.
                </p>
              </li>
              <li className="svc-step">
                <span>02</span>
                <h3>We send a plan</h3>
                <p>
                  We come back with a route, the car or guide, the rooms and one price. You can
                  change anything.
                </p>
              </li>
              <li className="svc-step">
                <span>03</span>
                <h3>You confirm</h3>
                <p>
                  Pay a deposit when you are ready. We handle the permits, the driver and the
                  check-in.
                </p>
              </li>
            </ol>
          </div>
        </section>

        {/* Stays */}
        <section className="svc-stays">
          <div className="svc-shell">
            <div className="svc-stays-head">
              <SectionLabel>Where you can stay</SectionLabel>
              <h2 className="svc-h2">Rooms and lodges we book</h2>
              <p className="svc-stays-lede">
                A short list of places our team has stayed in and can recommend. Pick one and
                tell us your dates. We will check the rate and confirm the room.
              </p>
            </div>

            {hotelsLoading ? (
              <div className="stay-grid">
                {[0, 1, 2].map((n) => (
                  <HotelSkeleton key={n} />
                ))}
              </div>
            ) : hotelsError ? (
              <div
                style={{
                  background: "#fff",
                  border: `1px solid ${colors.sand}`,
                  borderRadius: 12,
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
                  borderRadius: 12,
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
              <div className="stay-grid">
                {hotels.map((hotel) => (
                  <HotelCard key={hotel.id} hotel={hotel} onBook={handleBookStay} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Contact */}
        <section className="svc-contact" id="contact">
          <div className="svc-shell">
            <div className="svc-contact-grid">
              <div>
                <SectionLabel>{SERVICES_COPY.contactLabel}</SectionLabel>
                <h2 className="svc-h2">{SERVICES_COPY.contactHeadline}.</h2>
                <p className="svc-contact-body">{SERVICES_COPY.contactBody}</p>

                <div className="svc-contact-actions">
                  <a
                    href={`mailto:${SERVICES_COPY.email}?subject=Trip Enquiry`}
                    onClick={() => trackEvent("Lead", "Email", "Services Page")}
                    className="svc-btn-gold"
                  >
                    <IconMail aria-hidden="true" size={17} />
                    {SERVICES_COPY.contactCta}
                  </a>
                  <a
                    href={SERVICES_COPY.whatsapp}
                    onClick={() => trackEvent("Lead", "Whatsapp Contact", "Services Page")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="svc-btn-ghost"
                  >
                    <IconPhone aria-hidden="true" size={17} />
                    WhatsApp us
                  </a>
                </div>

                <div className="svc-contact-meta">
                  <button type="button" className="svc-meta-btn" onClick={copyEmail}>
                    <IconCopy aria-hidden="true" size={14} />
                    {copied ? "Copied" : SERVICES_COPY.email}
                  </button>
                  <a href={`tel:${SERVICES_COPY.phone}`} className="svc-meta-btn">
                    <IconPhone aria-hidden="true" size={14} />
                    {SERVICES_COPY.phone}
                  </a>
                </div>
              </div>

              <ul className="svc-promises">
                {PROMISE_CARDS.map((card) => (
                  <li key={card.title} className="svc-promise">
                    <h3>{card.title}</h3>
                    <p>{card.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {bookingTarget ? (
        <BookingModal trip={bookingTarget} isOpen onClose={() => setBookingTarget(null)} />
      ) : null}
    </div>
  );
};

export default ServicesPage;
