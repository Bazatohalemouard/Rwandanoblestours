import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { nextBookingReference } from "../utils/reference.js";
import { serializeListing, serializeTrip } from "../utils/serialize.js";
import { sendBookingEmails, sendMessageEmail } from "../lib/mailer.js";
import { validate } from "../middleware/validate.js";
import {
  bookingInputSchema,
  messageInputSchema,
  publicListingsQuerySchema,
  trackBookingSchema,
} from "../validators/schemas.js";

const router = Router();

// Legacy listings were created before the `service` field existed, so a
// service page also shows active listings whose type matches the service
// they used to belong to.
const LEGACY_SERVICE_TYPES = {
  tours: "TRIP",
  hotels: "HOTEL",
  "car-rentals": "CAR_RENTAL",
  "airport-transfers": "TRANSFER",
};

// Images uploaded through the admin are stored in Postgres when Cloudinary is
// not configured. They are served from here with a long-lived cache header.
router.get("/images/:id", async (req, res) => {
  const image = await prisma.uploadedImage.findUnique({
    where: { id: req.params.id },
    select: { mimeType: true, data: true },
  });

  if (!image) {
    return res.status(404).json({ error: "Image not found" });
  }

  res.set("Content-Type", image.mimeType);
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.send(Buffer.from(image.data));
});

router.get("/trips/", async (_req, res) => {
  const trips = await prisma.listing.findMany({
    where: { type: "TRIP", isActive: true },
    orderBy: { createdAt: "asc" },
  });

  res.json(trips.map(serializeTrip));
});

router.get(
  "/listings",
  validate(publicListingsQuerySchema, "query"),
  async (req, res) => {
    const { type, service } = req.validatedQuery;
    const legacyType = service ? LEGACY_SERVICE_TYPES[service] : null;

    const where = { isActive: true };
    if (service) {
      where.OR = [
        { service },
        ...(legacyType ? [{ service: null, type: legacyType }] : []),
      ];
    } else if (type) {
      where.type = type;
    }

    const listings = await prisma.listing.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });

    res.json(listings.map(serializeListing));
  }
);

function parseStartDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const error = new Error("Invalid start_date");
    error.status = 400;
    throw error;
  }
  return date;
}

async function createBookingWithReference(data) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = await nextBookingReference();
    try {
      return await prisma.booking.create({ data: { ...data, reference } });
    } catch (error) {
      const retryable =
        error?.code === "P2002" && attempt < 4 && String(error.meta?.target).includes("reference");
      if (!retryable) throw error;
    }
  }

  throw new Error("Could not allocate a booking reference");
}

router.post(
  "/send-booking/",
  validate(bookingInputSchema),
  async (req, res) => {
    const input = req.body;

    let listing = null;

    if (input.listing_id) {
      listing = await prisma.listing.findUnique({
        where: { id: input.listing_id },
        select: { id: true, title: true },
      });
    }

    if (!listing && input.trip_title) {
      listing = await prisma.listing.findFirst({
        where: { title: input.trip_title, type: "TRIP" },
        select: { id: true, title: true },
      });
    }

    const booking = await createBookingWithReference({
      listingId: listing?.id ?? null,
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      nationality: input.nationality || null,
      travelers: input.travelers,
      startDate: parseStartDate(input.start_date),
      accommodation: input.accommodation || null,
      dietaryNeeds: input.dietary_needs || null,
      specialRequests: input.special_requests || null,
      status: "PENDING",
    });

    void sendBookingEmails({ ...booking, tripTitle: input.trip_title }, listing).catch((error) =>
      console.error("[booking-email]", error)
    );

    res.status(201).json({ reference: booking.reference });
  }
);

router.post(
  "/track-booking",
  validate(trackBookingSchema),
  async (req, res) => {
    const { reference, email } = req.body;

    const booking = await prisma.booking.findFirst({
      where: {
        reference: { equals: reference, mode: "insensitive" },
        email: { equals: email, mode: "insensitive" },
      },
      select: {
        reference: true,
        status: true,
        travelers: true,
        startDate: true,
        createdAt: true,
        listing: { select: { title: true } },
      },
    });

    if (!booking) {
      return res.status(404).json({
        error: "We could not find that booking. Check the reference and email and try again.",
      });
    }

    res.json({
      reference: booking.reference,
      status: booking.status,
      tripTitle: booking.listing?.title ?? null,
      startDate: booking.startDate ? booking.startDate.toISOString().slice(0, 10) : null,
      travelers: booking.travelers,
      createdAt: booking.createdAt.toISOString(),
    });
  }
);

router.post(
  "/send-message/",
  validate(messageInputSchema),
  async (req, res) => {
    const input = req.body;

    const message = await prisma.message.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone || null,
        message: input.message,
      },
    });

    void sendMessageEmail(message).catch((error) =>
      console.error("[message-email]", error)
    );

    res.status(201).json({ message: "Message sent", id: message.id });
  }
);

export default router;
