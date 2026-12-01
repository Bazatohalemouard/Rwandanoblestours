import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import trips from "../../src/api/datasets/trips.js";

const prisma = new PrismaClient();

const HOTELS = [
  {
    id: "hotel-1",
    title: "Kigali Serena Hotel",
    subtitle: "Five-star comfort in the heart of Rwanda's capital, minutes from the convention centre and Kimironko Market.",
    country: "Rwanda",
    price: 180,
    currency: "USD",
    duration: "Per night",
    groupSize: "2",
    difficulty: null,
    badge: "Luxury",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1600&q=80",
    ],
    categories: ["Luxury", "City"],
    highlights: ["Rooftop pool", "Spa & wellness centre", "Airport transfer", "Breakfast included"],
    rating: 4.8,
    reviews: 412,
    extra: {
      stars: 5,
      pricePerNight: 180,
      amenities: ["Free Wi-Fi", "Pool", "Spa", "Gym", "Restaurant", "Bar", "Parking"],
    },
  },
  {
    id: "hotel-2",
    title: "Volcanoes Virunga Lodge",
    subtitle: "A hilltop eco-lodge with sweeping views of the Virunga volcanoes, a good base for gorilla trekking.",
    country: "Rwanda",
    price: 420,
    currency: "USD",
    duration: "Per night",
    groupSize: "2",
    difficulty: null,
    badge: "Best Seller",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1600&q=80",
    ],
    categories: ["Boutique", "Nature"],
    highlights: ["Volcano views", "Full board", "Guided treks", "Fireplace suites"],
    rating: 4.9,
    reviews: 268,
    extra: {
      stars: 4,
      pricePerNight: 420,
      amenities: ["Free Wi-Fi", "Restaurant", "Bar", "Fireplace", "Laundry", "Massage"],
    },
  },
  {
    id: "hotel-3",
    title: "Lake Kivu Beach Resort",
    subtitle: "Relaxed lakeside rooms with private beach access, sunset cruises and fresh fish dinners on the shore.",
    country: "Rwanda",
    price: 110,
    currency: "USD",
    duration: "Per night",
    groupSize: "2",
    difficulty: null,
    badge: null,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1600&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1600&q=80",
    ],
    categories: ["Beach", "Family"],
    highlights: ["Private beach", "Sunset boat cruise", "Kayaking", "Lake-view restaurant"],
    rating: 4.6,
    reviews: 197,
    extra: {
      stars: 4,
      pricePerNight: 110,
      amenities: ["Free Wi-Fi", "Beach", "Pool", "Restaurant", "Bar", "Kayaks", "Parking"],
    },
  },
];

function tripToListing(trip) {
  return {
    type: "TRIP",
    service: "tours",
    title: trip.title,
    subtitle: trip.subtitle ?? null,
    country: trip.country ?? "",
    price: trip.price ?? 0,
    currency: trip.currency || "USD",
    duration: trip.duration ?? null,
    groupSize: trip.groupSize ?? null,
    difficulty: trip.difficulty ?? null,
    badge: trip.badge ?? null,
    image: trip.image ?? null,
    gallery: trip.image ? [trip.image] : [],
    categories: trip.category ?? [],
    highlights: trip.highlights ?? [],
    itinerary: trip.itinerary ?? [],
    extra: null,
    rating: trip.rating ?? 0,
    reviews: trip.reviews ?? 0,
    isActive: true,
  };
}

async function seedTrips() {
  for (const trip of trips) {
    const data = tripToListing(trip);
    await prisma.listing.upsert({
      where: { id: String(trip.id) },
      update: data,
      create: { id: String(trip.id), ...data },
    });
  }
  console.log(`Seeded ${trips.length} trips`);
}

async function seedHotels() {
  for (const hotel of HOTELS) {
    const { id, ...data } = hotel;
    await prisma.listing.upsert({
      where: { id },
      update: { ...data, type: "HOTEL", service: "hotels", isActive: true },
      create: { id, ...data, type: "HOTEL", service: "hotels", isActive: true },
    });
  }
  console.log(`Seeded ${HOTELS.length} hotels`);
}

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";

  if (!email || !password) {
    console.warn("ADMIN_EMAIL or ADMIN_PASSWORD missing — skipping admin seed");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  console.log(`Seeded admin ${email}`);
}

async function main() {
  await seedAdmin();
  await seedTrips();
  await seedHotels();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
