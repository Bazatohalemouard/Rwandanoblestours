/**
 * herodata.js
 * All static content for the Hero section.
 * No JSX, no component logic — pure data only.
 */

import {
  IconTrekking,
  IconCarSuv,
  IconCar,
  IconBuildingAirport,
  IconBuildingEstate,
} from "@tabler/icons-react";

export const SERVICES = [
  {
    id: "tours",
    name: "Tours & Safaris",
    tagline: "Gorillas, game drives and good guides",
    icon: IconTrekking,
    isPrimary: false,
    page: "tours",
  },
  {
    id: "car-rentals",
    name: "Car Rentals",
    tagline: "Your keys or our driver",
    icon: IconCarSuv,
    isPrimary: false,
    page: "car-rentals",
  },
  {
    id: "airport-transfers",
    name: "Airport Transfers",
    tagline: "A driver waiting at arrivals",
    icon: IconBuildingAirport,
    isPrimary: false,
    page: "airport-transfers",
  },
  {
    id: "taxi",
    name: "Transport Services",
    tagline: "Rides across Kigali and beyond",
    icon: IconCar,
    isPrimary: false,
    page: "taxi",
  },
  {
    id: "hotels",
    name: "Hotel Bookings",
    tagline: "Beds from budget to five star",
    icon: IconBuildingEstate,
    isPrimary: false,
    page: "hotels",
  },
];

// ─── Hero copy ────────────────────────────────────────────────────────────────
export const HERO_COPY = {
  badge: "Based in Kigali. Guiding East Africa.",
  headline: "Come for the gorillas.",
  headlineEm: "Stay for the people.",
  subheadline:
    "We live here and we guide here. We know the trail up to the gorillas in Volcanoes, the canopy walk at Nyungwe, the lions in Akagera and the slow days on Lake Kivu. Tell us your dates and we will sort the rest.",
  servicesLabel: "What we do",
  destinationsLabel: "Where to next?",
  ctaPrimary: "See our trips",
  ctaSecondary: "Our services",
};
