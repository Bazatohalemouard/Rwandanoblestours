import {
  IconTrekking,
  IconCarSuv,
  IconCar,
  IconBuildingAirport,
  IconBuildingEstate,
  IconIdBadge2,
  IconClockHour4,
  IconFileDescription,
  IconShieldCheck,
  IconHeartHandshake,
} from "@tabler/icons-react";

/**
 * servicesdata.js
 * Static words for the Services pages. No JSX, no component logic.
 */

// ─── Page-level copy ─────────────────────────────────────────────────────────
export const SERVICES_COPY = {
  badge: "What we arrange",
  headline: "The practical side",
  headlineEm: "of your trip.",
  subheadline:
    "Cars, drivers, guides and rooms, arranged by a Kigali team that knows the roads. Tell us your dates and we will send one plan, with the price written down before you commit.",
  ctaLabel: "Get in touch",
  ctaSubtext: "We reply within one working day",
  contactLabel: "Start with a message",
  contactHeadline: "Tell us your dates",
  contactBody:
    "Send your dates, how many are travelling and what you want to see. We will reply with a simple plan and a price. There is no deposit needed to ask, and no follow-up unless you want one.",
  contactCta: "Email us",
  contactAlt: "Or call us",
  phone: "+250 788 608 794",
  email: "rwandanobletoursltd250@gmail.com",
  whatsapp: "https://wa.me/250788608794",
};

// ─── Services ─────────────────────────────────────────────────────────────────
export const SERVICES_LIST = [
  {
    id: "tours",
    name: "Tours & Safaris",
    tagline: "With guides who know the trails",
    description:
      "We build the day around what you want to see. Track gorillas in Volcanoes, walk the canopy at Nyungwe, look for lions in Akagera or spend a slow afternoon on Lake Kivu. Join a small group or travel privately. We arrange the permits, the car and the guide, and you set the pace.",
    icon: IconTrekking,
    image: "/images/library/gorilla_3_vetgvl.png",
    cta: "See the trips",
    isPrimary: true,
    highlights: [
      "Private, small group and family trips",
      "Day trips and longer circuits",
      "Gorilla tracking and wildlife drives",
      "Village visits and cultural evenings",
      "Birdwatching and forest walks",
      "Plans built around your dates",
    ],
  },
  {
    id: "car-rentals",
    name: "Car Rentals",
    tagline: "Drive it yourself or ride with us",
    description:
      "Our cars are serviced and insured for city streets and upcountry roads. Take the wheel yourself, or ask for one of our drivers who knows the way. If you want to cross into Uganda or Tanzania, we arrange the permit.",
    icon: IconCarSuv,
    image: "/images/fleet/land-cruiser-rwanda.jpg",
    cta: "See the cars",
    isPrimary: false,
    highlights: [
      "Self-drive, on your own schedule",
      "Driver included if you prefer to sit back",
      "Long drops between Kigali, Musanze and Kivu",
      "4x4s for rough roads",
      "Minivans for groups",
      "Insurance and roadside help included",
    ],
  },
  {
    id: "taxi",
    name: "Transport Services",
    tagline: "A car when you need one",
    description:
      "Need a lift across Kigali, a drop at the airport or a ride to Musanze? We quote one price before you get in. There is no surge pricing and no surprise at the end. Message us on WhatsApp or by email and we will confirm your driver.",
    icon: IconCar,
    image: "/images/fleet/kigali-taxis.jpg",
    cta: "Book a ride",
    isPrimary: false,
    highlights: [
      "Rides around Kigali",
      "Longer trips between towns",
      "Book ahead or at short notice",
      "One fixed price, quoted up front",
      "Saloon cars, SUVs and minivans",
    ],
  },
  {
    id: "hotels",
    name: "Hotel Bookings",
    tagline: "A good place to sleep",
    description:
      "We book rooms in Kigali, by Lake Kivu, near Volcanoes and inside the parks. That can be a simple guesthouse or a lodge with a view over the savanna. Tell us your budget and we will find a bed that suits you.",
    icon: IconBuildingEstate,
    image: "/images/library/unsplash-photo-1582719478250-c89cae4dc85b.jpg",
    cta: "See the stays",
    isPrimary: false,
    highlights: [
      "Lodges and larger hotels",
      "Small guesthouses and quiet rooms",
      "Tented camps for safari nights",
      "Lakeside and mountain stays",
      "Rates we have agreed with the owners",
      "Rooms bundled into trip packages",
    ],
  },
  {
    id: "airport-transfers",
    name: "Airport Transfers",
    tagline: "Someone waiting at arrivals",
    description:
      "We follow your flight, so a driver is there when you land. We hold a sign with your name, help with your bags and drive you to your hotel in a clean car. Going home, we get you to the terminal with time to spare.",
    icon: IconBuildingAirport,
    image: "/images/fleet/kigali-airport.jpg",
    cta: "Book a transfer",
    isPrimary: false,
    highlights: [
      "Your name on a board at arrivals",
      "We adjust if your flight is late",
      "Private cars or shared shuttles",
      "Cars for one person or a whole group",
      "Early morning and late night pickups",
    ],
  },
  {
    id: "visa",
    name: "Visa & Travel Advice",
    tagline: "The paperwork, explained",
    description:
      "Entry rules change, and it helps to have someone check them for you. We tell you which visa to apply for, what documents to carry and what health rules apply. If anything changes before you fly, we will let you know.",
    icon: IconIdBadge2,
    image: "/images/library/visa-east-africa.jpg",
    cta: "Ask about your visa",
    isPrimary: false,
    highlights: [
      "Tourist visa guidance",
      "Help with the e-visa form",
      "Yellow fever and health requirements",
      "Travel insurance advice",
      "A short checklist before you leave",
    ],
  },
];

// ─── Public service pages ─────────────────────────────────────────────────────
// Older listings predate the `service` field, so the type is kept as a fallback.
export const SERVICE_TYPE_BY_SLUG = {
  tours: "TRIP",
  hotels: "HOTEL",
  "car-rentals": "CAR_RENTAL",
  "airport-transfers": "TRANSFER",
  taxi: "TRANSFER",
  visa: "OTHER",
};

export const SERVICE_PAGE_COPY = {
  tours: {
    eyebrow: "Out on the trail",
    heading: "Trips you can book now",
    intro:
      "Our guides lead every trip below. Choose the one that fits your time and interests, then we will confirm permits, rooms and pickup with you.",
    emptyTitle: "We are still writing up our trips",
    emptyBody:
      "Tell us where you want to go and when. We will put together a private plan and send you a price within a working day.",
    cta: "Plan a private trip",
    inquiry: "I would like to plan a trip",
    bookLabel: "Book this trip",
  },
  hotels: {
    eyebrow: "Places to stay",
    heading: "Hotels and lodges we book",
    intro:
      "Rooms in Kigali, on Lake Kivu and close to the parks. Book through us and you get an agreed rate and one person to deal with.",
    emptyTitle: "No rooms listed here yet",
    emptyBody:
      "Send us your destination, dates and budget. We will find a room and send you the price.",
    cta: "Ask for a room",
    inquiry: "I need help booking a room",
    bookLabel: "Book this stay",
  },
  "car-rentals": {
    eyebrow: "On the road",
    heading: "Cars ready to go",
    intro:
      "Serviced and insured cars for Kigali and the upcountry roads. Drive yourself or add one of our drivers. Cross-border permits on request.",
    emptyTitle: "No cars listed this week",
    emptyBody:
      "Our fleet changes with demand. Tell us your dates and the kind of car you want, and we will confirm a price.",
    cta: "Ask for a car",
    inquiry: "I would like to hire a car",
    bookLabel: "Book this car",
  },
  "airport-transfers": {
    eyebrow: "When you land",
    heading: "Airport transfers, arranged",
    intro:
      "We track your flight and meet you at arrivals with your name on a board. Choose a private car or a shared ride, and we will take it from there.",
    emptyTitle: "No transfer options listed yet",
    emptyBody:
      "Send us your flight time and how many are travelling, and we will quote a car within minutes.",
    cta: "Ask for a transfer",
    inquiry: "I need an airport transfer",
    bookLabel: "Book this transfer",
  },
  taxi: {
    eyebrow: "Around town",
    heading: "Rides across Kigali",
    intro:
      "A lift across town or a longer drop to another city, at one agreed price. Book ahead or message us when you are ready to go.",
    emptyTitle: "No rides listed right now",
    emptyBody:
      "Tell us where you are, where you are going and when. We will send back a driver and a fixed price.",
    cta: "Ask for a ride",
    inquiry: "I need a ride",
    bookLabel: "Book this ride",
  },
  visa: {
    eyebrow: "Before you fly",
    heading: "Visas and entry rules",
    intro:
      "We keep an eye on visa categories, health rules and document lists, so you know what to carry before you travel.",
    emptyTitle: "No advice packages listed",
    emptyBody:
      "Send us your nationality and destination and we will walk you through what you need.",
    cta: "Ask a question",
    inquiry: "I have a visa question",
    bookLabel: "Ask for help",
  },
};

export function getServiceBySlug(slug) {
  return SERVICES_LIST.find((service) => service.id === slug) || null;
}

// ─── Small promises ───────────────────────────────────────────────────────────
export const TRUST_STATS = [
  { num: "1,200+", label: "Trips completed", icon: "ti-route" },
  { num: "5", label: "Countries covered", icon: "ti-map" },
  { num: "98%", label: "Happy travellers", icon: "ti-star" },
  { num: "24 hr", label: "Usual reply time", icon: "ti-clock" },
];

export const PROMISE_CARDS = [
  {
    icon: IconClockHour4,
    title: "A real reply",
    body: "A person reads every message and answers within one working day.",
  },
  {
    icon: IconFileDescription,
    title: "A clear quote",
    body: "We write down what is included and what it costs. You decide from there.",
  },
  {
    icon: IconShieldCheck,
    title: "Licensed and insured",
    body: "Our cars, guides and permits are in order, as the rules require.",
  },
  {
    icon: IconHeartHandshake,
    title: "People who live here",
    body: "Our team works in the countries we take you to. You talk to us, not a call centre.",
  },
];
