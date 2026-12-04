import PropTypes from "prop-types";
import { BrandLogo } from "../components/BrandLogo";
import { colors } from "../theme/colors";
import { trackEvent } from "../utils/analytics";
import rwandaFlag from "../assets/flags/rwanda.png";
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandYoutube,
  IconBrandWhatsapp,
} from "@tabler/icons-react";

const offices = [
  {
    flag: rwandaFlag,
    city: "Kigali",
    country: "Rwanda",
    address: "KN 67 Street, Kiyovu, Nyarugenge, Kigali, Rwanda",
    phone: "+250 788 608 794",
    email: "rwandanobletoursltd250@gmail.com",
  },
];

const socials = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597033894080&mibextid=ZbWKwL",
    Icon: IconBrandFacebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/rwandanobletoursltd?hvrq=MWh6bzN0azByeHlmZA==",
    Icon: IconBrandInstagram,
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@rwandanoblestoursltd?si=Oc8v7kR-4VDYrtme",
    Icon: IconBrandYoutube,
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/250788608794",
    Icon: IconBrandWhatsapp,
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
          <BrandLogo size={36} light />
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

        <div>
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
            Follow us
          </h4>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                onClick={() => trackEvent("Social", `Clicked ${label}`, "Footer section")}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  border: "1px solid rgba(255,255,255,0.22)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  background: "rgba(255,255,255,0.06)",
                  transition: "background 0.2s, border-color 0.2s, color 0.2s, transform 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = colors.goldLight;
                  e.currentTarget.style.borderColor = colors.goldLight;
                  e.currentTarget.style.color = colors.jungle;
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.22)";
                  e.currentTarget.style.color = "#fff";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <Icon size={20} stroke={1.8} />
              </a>
            ))}
          </div>
          <p
            style={{
              color: "rgba(255,255,255,0.55)",
              fontSize: 12.5,
              lineHeight: 1.7,
              margin: "14px 0 0",
              maxWidth: 220,
            }}
          >
            Follow our guides and see the places we visit.
          </p>
        </div>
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
        <div>
          <p style={{ color: "rgba(255,255,255,0.58)", fontSize: 12.5, lineHeight: 1.6, margin: 0 }}>
            © 2026 Rwanda Noble Tours Ltd. All rights reserved.
          </p>
          <p style={{ color: "rgba(255,255,255,0.42)", fontSize: 11.5, lineHeight: 1.6, margin: "4px 0 0" }}>
            Airport, taxi and safari vehicle photos by Hanay, Dave Proffer and Zameer Jivraj via{" "}
            <a
              href="https://commons.wikimedia.org"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.55)", textDecoration: "underline" }}
            >
              Wikimedia Commons
            </a>{" "}
            (
            <a
              href="https://creativecommons.org/licenses/by/2.0"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.55)", textDecoration: "underline" }}
            >
              CC BY 2.0
            </a>
            ,{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/3.0"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.55)", textDecoration: "underline" }}
            >
              CC BY-SA 3.0
            </a>
            ,{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.55)", textDecoration: "underline" }}
            >
              CC BY-SA 4.0
            </a>
            ).
          </p>
        </div>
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
