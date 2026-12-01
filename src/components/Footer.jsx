import PropTypes from "prop-types";
import { IMUTLogo } from "../components/IMUTLogo";
import { colors } from "../theme/colors";
import { trackEvent } from "../utils/analytics";
import rwandaFlag from "../assets/flags/rwanda.png";

const offices = [
  {
    flag: rwandaFlag,
    city: "Kigali",
    country: "Rwanda",
    address: "KK 35 Ave, Kigali",
    phone: "+250 788 608 794",
    email: "customer.support@rwandanoble.tours",
  },
];

const linkStyle = {
  background: "none",
  border: "none",
  color: "rgba(255,255,255,0.72)",
  fontSize: 14,
  cursor: "pointer",
  padding: "10px 0",
  minHeight: 44,
  textAlign: "left",
  display: "flex",
  alignItems: "center",
  fontFamily: "inherit",
};

export const Footer = ({ setPage }) => (
  <footer style={{ background: colors.jungle, color: "#fff" }}>
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "56px 20px 28px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 36,
          marginBottom: 40,
        }}
      >
        <div>
          <IMUTLogo size={36} light />
          <p style={{ color: "rgba(255,255,255,0.68)", fontSize: 13.5, lineHeight: 1.7, margin: "14px 0 18px" }}>
            We live in Kigali and guide trips across Rwanda and its neighbours. Call us and a person will answer.
          </p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {offices.map((office) => (
              <li key={office.city}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <img
                    src={office.flag}
                    alt={`${office.country} flag`}
                    style={{ width: 18, height: 12, objectFit: "cover", borderRadius: 2 }}
                  />
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>
                    {office.city}, {office.country}
                  </span>
                </div>
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, lineHeight: 1.7, margin: "0 0 4px" }}>
                  {office.address}
                </p>
                <a
                  href={`tel:${office.phone.replace(/[^+\d]/g, "")}`}
                  style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, lineHeight: 1.9, textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 44 }}
                >
                  {office.phone}
                </a>
                <a
                  href={`mailto:${office.email}`}
                  style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, lineHeight: 1.9, textDecoration: "none", display: "inline-flex", alignItems: "center", minHeight: 44, overflowWrap: "anywhere" }}
                >
                  {office.email}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {[
          {
            title: "Explore",
            links: ["Home", "Trips", "About Us", "Contact", "Track booking"],
            pages: ["home", "trips", "about", "contact", "track"],
            newTab: false,
          },
          {
            title: "What we do",
            links: ["Tours", "Car Rentals", "Airport Transfers", "Taxi & Cab Service", "Accommodation"],
            pages: ["services", "services", "services", "services", "services"],
            newTab: false,
          },
          {
            title: "Keep in touch",
            links: ["Instagram", "WhatsApp"],
            pages: ["https://www.instagram.com/imut_tours/", "https://wa.me/250788608794"],
            newTab: true,
          },
        ].map((col) => (
          <div key={col.title}>
            <h4
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: colors.goldLight,
                margin: "0 0 10px",
              }}
            >
              {col.title}
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {col.links.map((link, i) => (
                <li key={link}>
                  <button
                    onClick={() => {
                      if (col.newTab) {
                        trackEvent("Navigation", `Clicked ${link} Link`, "Footer section");
                        window.open(col.pages[i], "_blank", "noopener,noreferrer");
                      } else {
                        setPage(col.pages[i], null, "Footer section");
                      }
                    }}
                    style={linkStyle}
                  >
                    {link}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,0.12)",
          paddingTop: 22,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <p style={{ color: "rgba(255,255,255,0.58)", fontSize: 12.5, lineHeight: 1.6, margin: 0 }}>
          © 2026 Rwanda Noble Tours. A division of International Marathon United Technology Rwanda Ltd.
        </p>
        <button
          onClick={() => setPage("track", null, "Footer section")}
          style={{ ...linkStyle, minHeight: 44, color: "rgba(255,255,255,0.72)" }}
        >
          Check a booking
        </button>
      </div>
    </div>
  </footer>
);

Footer.propTypes = {
  setPage: PropTypes.func.isRequired,
};
