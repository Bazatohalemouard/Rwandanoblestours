import { colors } from "../../theme/colors";
import PropTypes from "prop-types";

export const CallToAction = ({ setPage }) => {
  return (
    <section
      style={{
        background: colors.jungle,
        padding: "72px 20px",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h2
          style={{
            fontSize: "clamp(28px, 4vw, 48px)",
            color: "#fff",
            fontFamily: "'Nunito', sans-serif",
            fontWeight: 700,
            margin: "0 0 16px",
          }}
        >
          Let's plan the days you will talk about
        </h2>
        <p
          style={{
            color: "rgba(255,255,255,0.8)",
            fontSize: 16,
            lineHeight: 1.7,
            margin: "0 0 36px",
          }}
        >
          Tell us the places you want to see and the days you have. We will send
          back a simple plan with honest prices.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => setPage("contact", null, "Homepage CTA")}
            style={{
              background: "#fff",
              color: colors.jungle,
              border: "none",
              cursor: "pointer",
              padding: "16px 32px",
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 700,
              transition: "transform 0.15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            Plan My Trip
          </button>
          <button
            onClick={() => setPage("trips", null, "Homepage CTA")}
            style={{
              background: "rgba(255,255,255,0.15)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.4)",
              cursor: "pointer",
              padding: "16px 32px",
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            Browse Trips
          </button>
        </div>
      </div>
    </section>
  );
};

CallToAction.propTypes = {
  setPage: PropTypes.func.isRequired,
};