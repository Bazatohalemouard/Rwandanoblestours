import { useState } from "react";
import { colors } from "../theme/colors";
import { useSEO } from "../utils/useSEO";
import { trackBooking } from "../api/APIHandler";
import { SERVICES_COPY } from "../api/datasets/servicesdata";
import PageHeader from "../components/PageHeader";

const STATUS_COPY = {
  PENDING: "We have your request and a guide is checking availability.",
  CONFIRMED: "Your trip is confirmed. See you in Rwanda.",
  CANCELLED: "This booking was cancelled. Talk to us if you think that is a mistake.",
  COMPLETED: "This trip is complete. Thank you for travelling with us.",
};

const STATUS_STYLE = {
  PENDING: { background: colors.goldPale, color: colors.gold, border: colors.gold },
  CONFIRMED: { background: "#EAF4EC", color: colors.jungle, border: colors.jungle },
  CANCELLED: { background: "#FBEFEA", color: "#9A3B22", border: "#9A3B22" },
  COMPLETED: { background: "#EEF1EE", color: colors.textMuted, border: colors.sand },
};

const inputStyle = {
  width: "100%",
  padding: "13px 14px",
  border: `1.5px solid ${colors.sand}`,
  borderRadius: 10,
  fontSize: 15,
  color: colors.brand,
  background: "#fff",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
  minHeight: 48,
};

export default function TrackBookingPage() {
  useSEO({
    title: "Track your booking | Rwanda Noble Tours & Travel",
    description:
      "Check the status of your Rwanda Noble Tours booking with your reference number and email address.",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Track booking", url: "/track" },
    ],
  });

  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBooking(null);
    setLoading(true);
    try {
      const result = await trackBooking(reference, email);
      setBooking(result);
    } catch (requestError) {
      setError(
        requestError.message ||
          "We could not check that just now. Please try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", background: colors.cream }}>
      <PageHeader
        title="Track your booking"
        breadcrumb={
          <span>
            <a href="/" style={{ color: "inherit" }}>
              Home
            </a>{" "}
            / <span>Track booking</span>
          </span>
        }
      />

      <main style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", padding: "48px 20px 80px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <p
            style={{
              color: colors.gold,
              fontSize: 12.5,
              fontWeight: 800,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              margin: "0 0 10px",
            }}
          >
Your request
          </p>
          <h1
            style={{
              fontFamily: "'Nunito', sans-serif",
              fontSize: "clamp(26px, 4vw, 36px)",
              color: colors.brand,
              margin: "0 0 12px",
            }}
          >
Where does my trip stand?
          </h1>
          <p style={{ color: colors.textMuted, fontSize: 15, lineHeight: 1.75, margin: "0 0 28px" }}>
Enter the reference from your confirmation and the email you booked with. We will show
you the latest status. Nothing is shared with anyone else.
          </p>

          <form
            onSubmit={handleSubmit}
            style={{
              background: "#fff",
              border: `1px solid ${colors.sand}`,
              borderRadius: 18,
              padding: "clamp(20px, 5vw, 32px)",
            }}
          >
            <label
              htmlFor="track-reference"
              style={{ display: "block", fontSize: 13, fontWeight: 700, color: colors.brand, marginBottom: 7 }}
            >
              Booking reference
            </label>
            <input
              id="track-reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="RNT-2026-0001"
              required
              autoComplete="off"
              style={{ ...inputStyle, marginBottom: 20 }}
            />

            <label
              htmlFor="track-email"
              style={{ display: "block", fontSize: 13, fontWeight: 700, color: colors.brand, marginBottom: 7 }}
            >
              Email you booked with
            </label>
            <input
              id="track-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              style={{ ...inputStyle, marginBottom: 24 }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                minHeight: 50,
                background: loading ? colors.textMuted : colors.jungle,
                color: "#fff",
                border: "none",
                borderRadius: 11,
                fontSize: 15,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "inherit",
              }}
            >
              {loading ? "Checking..." : "Check my booking"}
            </button>
          </form>

          {error ? (
            <div
              role="alert"
              style={{
                marginTop: 20,
                background: "#FFF3EF",
                border: "1px solid #E8B7A4",
                borderRadius: 14,
                padding: "18px 20px",
                color: "#9A3B22",
                fontSize: 14,
                lineHeight: 1.7,
              }}
            >
              {error}
            </div>
          ) : null}

          {booking ? (
            <div
              style={{
                marginTop: 20,
                background: "#fff",
                border: `1px solid ${colors.sand}`,
                borderRadius: 18,
                padding: "clamp(20px, 5vw, 32px)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 18,
                }}
              >
                <div>
                  <p style={{ fontSize: 11.5, fontWeight: 700, color: colors.textMuted, margin: "0 0 3px" }}>
                    Reference
                  </p>
                  <p
                    style={{
                      fontFamily: "'Nunito', sans-serif",
                      fontSize: 20,
                      fontWeight: 800,
                      color: colors.brand,
                      margin: 0,
                    }}
                  >
                    {booking.reference}
                  </p>
                </div>
                <span
                  style={{
                    background: STATUS_STYLE[booking.status]?.background || colors.sand,
                    color: STATUS_STYLE[booking.status]?.color || colors.brand,
                    border: `1px solid ${STATUS_STYLE[booking.status]?.border || colors.sand}`,
                    borderRadius: 99,
                    padding: "6px 14px",
                    fontSize: 12.5,
                    fontWeight: 800,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  {booking.status}
                </span>
              </div>

              <p style={{ color: colors.textMuted, fontSize: 14.5, lineHeight: 1.7, margin: "0 0 20px" }}>
                {STATUS_COPY[booking.status] || "We are looking into this one."}
              </p>

              <dl style={{ margin: 0, display: "grid", gap: 0 }}>
                {[
                  ["Trip", booking.tripTitle || "Custom arrangement"],
                  ["Travellers", `${booking.travelers}`],
                  ["Start date", booking.startDate || "To be agreed"],
                  ["Requested on", booking.createdAt ? booking.createdAt.slice(0, 10) : "Not recorded"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 14,
                      padding: "11px 0",
                      borderTop: `1px solid ${colors.sand}`,
                    }}
                  >
                    <dt style={{ color: colors.textMuted, fontSize: 13 }}>{label}</dt>
                    <dd style={{ color: colors.brand, fontSize: 13.5, fontWeight: 700, textAlign: "right", margin: 0 }}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <p style={{ margin: "24px 0 0", fontSize: 13.5, color: colors.textMuted, lineHeight: 1.7 }}>
            Lost your reference? Send us a note at{" "}
            <a href={`mailto:${SERVICES_COPY.email}`} style={{ color: colors.jungle, fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 44 }}>
              {SERVICES_COPY.email}
            </a>{" "}
            or call {SERVICES_COPY.phone} and we will find it for you.
          </p>
        </div>
      </main>
    </div>
  );
}
