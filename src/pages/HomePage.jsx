import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useSEO } from "../utils/useSEO";
import { fetchTrips, fetchCountries } from "../api/APIHandler";
import rwandaFlag from "../assets/flags/rwanda.png";
import ugandaFlag from "../assets/flags/uganda.png";
import tanzaniaFlag from "../assets/flags/tanzania.png";
import kenyaFlag from "../assets/flags/kenya.png";
import burundiFlag from "../assets/flags/burundi.png";
import southSudanFlag from "../assets/flags/south-sudan.png";
import { FeaturedTrips } from "../components/homepage/FeaturedTrips";
import { Testimonials } from "../components/homepage/Testimonials";
import { CallToAction } from "../components/homepage/CallToAction";
import HeroServices from "../components/homepage/HeroServices";


// ─── Home Page ────────────────────────────────────────────────────────────────
export const HomePage = ({ setPage }) => {
  const [trips, setTrips] = useState([]);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [tripsError, setTripsError] = useState("");
  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  useSEO({
    title: "Home | Rwanda Noble Tours & Travel",
    description: "Car rental, airport transfers, private drivers and guided tours in Kigali and across Rwanda and East Africa. Rwanda Noble Tours arranges the car, the driver and the trip.",
    breadcrumbs: [
      { name: "Home", url: "/" },
    ],
  });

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
    fetchTrips()
      .then((data) => {
        if (active) setTrips(data.slice(0, 3));
      })
      .catch(() => {
        if (active) setTripsError("We could not load our trips just now. Please try again in a moment.");
      })
      .finally(() => {
        if (active) setTripsLoading(false);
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

  const testimonials = [
    {
      name: "Sarah M.",
      country: "United Kingdom",
      text: "We got within a few metres of a gorilla family in Volcanoes. Our guide knew every step of the trail and told us when to stop and just watch.",
      trip: "Rwanda Gorilla Trek",
      rating: 5,
    },
    {
      name: "James K.",
      country: "United States",
      text: "Our driver was waiting when we landed at Kigali and the room was ready when we arrived. Small things, but they made the first day easy.",
      trip: "Uganda Double Gorilla Safari",
      rating: 5,
    },
    {
      name: "Amara N.",
      country: "Germany",
      text: "We sat by Lake Kivu at sunset with coffee from a farm we had visited that morning. Nobody rushed us to leave.",
      trip: "Lake Kivu Weekend",
      rating: 5,
    },
  ];

  return (
    <div>
      <HeroServices countries={countries} countriesLoading={countriesLoading} setPage={setPage} fetchCountryFlag={fetchCountryFlag} />
      <FeaturedTrips trips={trips} tripsLoading={tripsLoading} tripsError={tripsError} setPage={setPage} />
      <CallToAction setPage={setPage} />
      <Testimonials testimonials={testimonials} />
    </div>
  );
};

HomePage.propTypes = {
  setPage: PropTypes.func.isRequired,
};
