import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { fetchLocations, fetchCountries } from "../api/APIHandler";
import { colors } from "../theme/colors";
import { Spinner } from "../components/Spinner";
import { LocationCard } from "../components/LocationCard";
import rwandaFlag from "../assets/flags/rwanda.png";
import ugandaFlag from "../assets/flags/uganda.png";
import tanzaniaFlag from "../assets/flags/tanzania.png";
import burundiFlag from "../assets/flags/burundi.png";
import kenyaFlag from "../assets/flags/kenya.png";
import southSudanFlag from "../assets/flags/south-sudan.png";

// ─── Locations Page ───────────────────────────────────────────────────────────
export const LocationsPage = ({ setPage }) => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationsError, setLocationsError] = useState("");
  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);

  const [filter, setFilter] = useState("All");

  const fetchCountryFlag = (country) => {
    if (country === "Rwanda") return rwandaFlag;
    if (country === "Uganda") return ugandaFlag;
    if (country === "Tanzania") return tanzaniaFlag;
    if (country === "Burundi") return burundiFlag;
    if (country === "Kenya") return kenyaFlag;
    if (country === "South Sudan") return southSudanFlag;
    return "";
  }


  useEffect(() => {
    let active = true;
    fetchLocations()
      .then((data) => {
        if (active) setLocations(data);
      })
      .catch(() => {
        if (active) setLocationsError("We could not load our places just now. Please try again in a moment.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchCountries()
      .then((data) => {
        if (active) setCountries(data);
      })
      .catch(() => {
        if (active) setCountries([]);
      })
      .finally(() => {
        if (active) setCountriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    filter === "All"
      ? locations
      : locations.filter((l) => l.country === filter);

  return (
    <div style={{ paddingTop: 68, minHeight: "100vh", background: colors.cream }}>
      {/* Header */}
      <div
        style={{
          background: `linear-gradient(135deg, ${colors.brand} 0%, ${colors.brandLight} 100%)`,
          padding: "60px 24px 48px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            color: colors.goldLight,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Our Destinations
        </p>
        <h1
          style={{
            fontSize: "clamp(32px, 5vw, 56px)",
            color: "#fff",
            fontFamily: "'Nunito', sans-serif",
            fontWeight: 700,
            margin: "0 0 16px",
          }}
        >
          Where Will You Go?
        </h1>
        <p
          style={{
            color: "rgba(255,255,255,0.75)",
            fontSize: 16,
            maxWidth: 520,
            margin: "0 auto 32px",
            lineHeight: 1.7,
          }}
        >
          This is where your East Africa trip starts. We guide in Rwanda, Uganda, Tanzania, Kenya and Burundi.
        </p>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {countriesLoading && <Spinner />}
          {!countriesLoading && countries.map((f) => (
            <button
              key={f.name}
              onClick={() => setFilter(f.name)}
              style={{
                background:
                  filter === f.name ? colors.gold : "rgba(255,255,255,0.12)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.25)",
                cursor: "pointer",
                padding: "8px 20px",
                borderRadius: 99,
                fontSize: 14,
                fontWeight: filter === f.name ? 700 : 400,
                transition: "all 0.2s",
              }}
            >

              {fetchCountryFlag(f.name) ? (

                <img
                  src={fetchCountryFlag(f.name)}
                  alt=""
                  style={{ width: 16, height: 16, borderRadius: "50%", objectFit: "cover" }}
                />

              ) : (
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9,
                  }}
                >
                </span>
              )}
              <span style={{ marginLeft: 6 }}>{f.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 24px" }}>
        {loading ? (
          <Spinner />
        ) : locationsError ? (
          <div role="alert" style={{ color: colors.brand, fontSize: 15, lineHeight: 1.7 }}>
            {locationsError} In the meantime, ask us about a place and we will send you a short guide.
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ color: colors.textMuted, fontSize: 15, lineHeight: 1.7 }}>
            We are adding place guides. Ask us about Rwanda, Uganda, Tanzania, Kenya or Burundi and we will help you plan.
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 28,
            }}
          >
            {filtered.map((loc) => (
              <LocationCard key={loc.id} loc={loc} setPage={setPage} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

LocationsPage.propTypes = {
  setPage: PropTypes.func.isRequired,
};