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
    id: "car-rentals",
    name: "Car Rentals",
    tagline: "Your keys or our driver",
    icon: IconCarSuv,
    isPrimary: false,
    page: "car-rentals",
  },
  {
    id: "hotels",
    name: "Hotel Bookings",
    tagline: "Beds from budget to five star",
    icon: IconBuildingEstate,
    isPrimary: false,
    page: "hotels",
  },
  {
    id: "tours",
    name: "Tours & Safaris",
    tagline: "Gorillas, game drives and good guides",
    icon: IconTrekking,
    isPrimary: false,
    page: "tours",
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
];

// ─── Hero copy ────────────────────────────────────────────────────────────────
export const HERO_COPY = {
  badge: "Car rental, transport and tours in Kigali.",
  headline: "Rent a car. Book a driver.",
  headlineEm: "Explore Rwanda.",
  subheadline:
    "Private cars, airport transfers and trusted drivers in Kigali, plus guided tours and safaris across Rwanda and East Africa. Tell us your dates and we will handle the road.",
  servicesLabel: "What we do",
  destinationsLabel: "Where to next?",
  ctaPrimary: "Explore our services",
  ctaSecondary: "Our services",
  ctaHotel: "Book a hotel",
};
