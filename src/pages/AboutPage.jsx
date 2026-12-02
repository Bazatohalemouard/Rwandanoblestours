import PropTypes from "prop-types";
import { colors } from "../theme/colors";
import { useSEO, buildOrganizationSchema, buildWebPageSchema } from "../utils/useSEO";
import ceoIcon from "../assets/icons/man.png";
import guideIcon from "../assets/icons/tour-guide.png";
import customerSupportIcon from "../assets/icons/customer-service.png";
import emailIcon from "../assets/icons/email.png";
import phoneIcon from "../assets/icons/phone.png";
import PageHeader from "../components/PageHeader";

const PHOTOS = {
  gorillas:
    "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731334/gorilla_3_vetgvl.png",
  kigali:
    "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731890/kigali_city_gvww9w.jpg",
  nyungwe:
    "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731321/canopy_2_detqqd.jpg",
  akagera:
    "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731330/akagera_5_ivojur.jpg",
  kivu: "https://res.cloudinary.com/dht699doy/image/upload/q_auto/f_auto/v1777731332/kivu_boat_3_nscpws.png",
};

const fallBack = (event) => {
  if (event.currentTarget.dataset.fallback) return;
  event.currentTarget.dataset.fallback = "true";
  event.currentTarget.src = "/images/img_placeholder.png";
};

const sectionStyle = {
  maxWidth: 1100,
  margin: "0 auto",
};

const labelStyle = {
  color: colors.gold,
  fontSize: 12.5,
  fontWeight: 800,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  margin: "0 0 10px",
};

const headingStyle = {
  fontSize: "clamp(26px, 4vw, 40px)",
  color: colors.brand,
  fontFamily: "'Nunito', sans-serif",
  fontWeight: 700,
  margin: "0 0 14px",
};

export const AboutPage = ({ setPage }) => {
  useSEO({
    title: "About Us | Rwanda Noble Tours & Travel",
    description:
      "Meet the Kigali team behind Rwanda Noble Tours. We guide gorilla treks in Volcanoes, game drives in Akagera and forest walks in Nyungwe.",
    schemas: [
      buildOrganizationSchema(),
      buildWebPageSchema({
        name: "About Us",
        description:
          "Meet the Kigali team behind Rwanda Noble Tours. We guide gorilla treks in Volcanoes, game drives in Akagera and forest walks in Nyungwe.",
        path: "/about",
      }),
    ],
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "About", url: "/about" },
    ],
  });

  const team = [
    {
      name: "Jean Bosco Nshimiyimana",
      role: "Managing Director",
      email: "rwandanobletoursltd250@gmail.com",
      phone: "(+250) 788 608 794",
      emoji: ceoIcon,
    },
    {
      name: "Mathieu Uwashema",
      role: "Head of guides",
      email: "rwandanobletoursltd250@gmail.com",
      phone: "(+250) 780 375 925",
      emoji: guideIcon,
    },
    {
      name: "Customer Support",
      role: "Here for your questions",
      email: "rwandanobletoursltd250@gmail.com",
      phone: "(+250) 789 925 766",
      emoji: customerSupportIcon,
    },
  ];

  const values = [
    {
      image: PHOTOS.gorillas,
      title: "Keep the wild wild",
      desc: "Part of every booking goes to gorilla and chimpanzee conservation. We follow the park rules on every trek.",
      wide: true,
    },
    {
      image: PHOTOS.kigali,
      title: "Hire close to home",
      desc: "Our guides, drivers and cooks live in the places we visit. We buy supplies from local shops.",
    },
    {
      image: PHOTOS.nyungwe,
      title: "Plan for real people",
      desc: "Some days you want a dawn start. Some days you want a late breakfast. We ask, then we build the day.",
    },
    {
      image: PHOTOS.akagera,
      title: "Take care of the details",
      desc: "Permits, park fees, seats and rooms are checked before you travel. You get one name to call if anything changes.",
    },
  ];

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", background: colors.cream }}>
      <PageHeader
        title="Who we are"
        breadcrumb={
          <span>
            <a href="/">Home</a> / <span>About Us</span>
          </span>
        }
      />

      {/* Story: photo sits beside the copy, then swaps sides further down */}
      <section style={{ background: colors.cream, padding: "44px 20px 64px" }}>
        <div
          style={{
            ...sectionStyle,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "clamp(24px, 5vw, 56px)",
            alignItems: "center",
          }}
        >
          <div style={{ order: 2 }}>
            <div style={{ position: "relative", paddingTop: 8 }}>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 18,
                  right: -10,
                  bottom: -14,
                  border: `1px solid ${colors.gold}`,
                  borderRadius: 20,
                }}
              />
              <img
                src={PHOTOS.gorillas}
                alt="Mountain gorillas in Volcanoes National Park"
                loading="lazy"
                onError={fallBack}
                style={{
                  position: "relative",
                  display: "block",
                  width: "100%",
                  minHeight: 260,
                  maxHeight: 420,
                  objectFit: "cover",
                  borderRadius: 18,
                }}
              />
            </div>
            <p style={{ fontSize: 12.5, color: colors.textMuted, margin: "16px 0 0" }}>
              Volcanoes National Park, early morning.
            </p>
          </div>

          <div style={{ order: 1 }}>
            <p style={labelStyle}>A little background</p>
            <h2 style={headingStyle}>We started with luggage, not safaris</h2>
            <p
              style={{
                color: colors.textMuted,
                fontSize: 15.5,
                lineHeight: 1.8,
                margin: "0 0 16px",
              }}
            >
              IMUT began as International Marathon United Technology, moving people and
              equipment around East Africa. We learned the roads, the border crossings and
              how to fix a problem at short notice.
            </p>
            <p
              style={{
                color: colors.textMuted,
                fontSize: 15.5,
                lineHeight: 1.8,
                margin: "0 0 24px",
              }}
            >
              Rwanda Noble Tours grew out of that work. We are based in Kigali. Our guides
              lead treks to the gorillas in Volcanoes, walks through the canopy at Nyungwe,
              drives among the lions in Akagera and quiet days on Lake Kivu. We also take
              travellers to Uganda, Kenya, Tanzania, Burundi and South Sudan.
            </p>
            <button
              onClick={() => setPage("contact", null, "About Us Page")}
              style={{
                background: colors.jungle,
                color: "#fff",
                border: "none",
                cursor: "pointer",
                padding: "14px 28px",
                minHeight: 48,
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 600,
              }}
            >
              Talk to us
            </button>
          </div>
        </div>
      </section>

      {/* A wider pause in the page, image first on small screens */}
      <section style={{ background: "#fff", padding: "0 20px 56px" }}>
        <div
          style={{
            ...sectionStyle,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "clamp(20px, 4vw, 40px)",
            alignItems: "center",
          }}
        >
          <img
            src={PHOTOS.kivu}
            alt="Boats on Lake Kivu"
            loading="lazy"
            onError={fallBack}
            style={{
              width: "100%",
              height: "clamp(220px, 32vw, 360px)",
              objectFit: "cover",
              borderRadius: 18,
              display: "block",
            }}
          />
          <div>
            <p style={labelStyle}>Why we do it</p>
            <h2 style={headingStyle}>The country stays with you</h2>
            <p
              style={{
                color: colors.textMuted,
                fontSize: 15.5,
                lineHeight: 1.8,
                margin: "0 0 12px",
              }}
            >
              An hour with a gorilla family in the mist changes how you see the world. So does
              a boat ride on Lake Kivu with the volcanoes behind you, or a first sighting of
              elephants in Akagera.
            </p>
            <p
              style={{
                color: colors.textMuted,
                fontSize: 15.5,
                lineHeight: 1.8,
                margin: 0,
              }}
            >
              We still get that feeling when we plan a trip. That is why we keep our groups
              small and our guides with the same families for years.
            </p>
          </div>
        </div>
      </section>

      {/* Values: one wider photo, then an uneven pair */}
      <section style={{ background: colors.cream, padding: "48px 20px 64px" }}>
        <div style={sectionStyle}>
          <p style={labelStyle}>What matters to us</p>
          <h2 style={{ ...headingStyle, marginBottom: 32 }}>How we work</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 20,
            }}
          >
            {values.map((v) => (
              <div
                key={v.title}
                style={{
                  background: "#fff",
                  borderRadius: 16,
                  overflow: "hidden",
                  border: `1px solid ${colors.sand}`,
                }}
              >
                <img
                  src={v.image}
                  alt=""
                  loading="lazy"
                  onError={fallBack}
                  style={{
                    width: "100%",
                    height: v.wide ? 190 : 150,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div style={{ padding: "20px 22px 24px" }}>
                  <h3
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: colors.brand,
                      margin: "0 0 8px",
                      fontFamily: "'Nunito', sans-serif",
                    }}
                  >
                    {v.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 14,
                      color: colors.textMuted,
                      lineHeight: 1.7,
                      margin: 0,
                    }}
                  >
                    {v.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team: no stock portraits, just the people you can actually call */}
      <section style={{ background: "#fff", padding: "48px 20px 72px" }}>
        <div style={sectionStyle}>
          <p style={labelStyle}>The people you deal with</p>
          <h2 style={{ ...headingStyle, marginBottom: 28 }}>Reach a real person</h2>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 20,
            }}
          >
            {team.map((member) => (
              <div
                key={member.name}
                style={{
                  background: colors.cream,
                  borderRadius: 18,
                  padding: "24px 22px",
                  border: `1px solid ${colors.sand}`,
                  flex: "1 1 240px",
                  maxWidth: 320,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <img
                    src={member.emoji}
                    alt=""
                    style={{ width: 44, height: 44, objectFit: "contain", flexShrink: 0 }}
                  />
                  <div>
                    <h3
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: colors.brand,
                        fontFamily: "'Nunito', sans-serif",
                        margin: 0,
                      }}
                    >
                      {member.name}
                    </h3>
                    <p
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: colors.gold,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        margin: "2px 0 0",
                      }}
                    >
                      {member.role}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <a
                    href={`mailto:${member.email}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      minHeight: 40,
                      fontSize: 13,
                      color: colors.brand,
                      textDecoration: "none",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <img src={emailIcon} alt="" style={{ width: 16, height: 16, flexShrink: 0 }} />
                    {member.email}
                  </a>
                  <a
                    href={`tel:${member.phone.replace(/[^+\d]/g, "")}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      minHeight: 40,
                      fontSize: 13,
                      color: colors.brand,
                      textDecoration: "none",
                    }}
                  >
                    <img src={phoneIcon} alt="" style={{ width: 16, height: 16, flexShrink: 0 }} />
                    {member.phone}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

AboutPage.propTypes = {
  setPage: PropTypes.func.isRequired,
};
