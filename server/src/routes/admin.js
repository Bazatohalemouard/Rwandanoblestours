import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import {
  cloudinaryEnabled,
  createUploadSignature,
  uploadImage,
} from "../lib/cloudinary.js";
import { storeImage } from "../lib/imageStore.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { uploadImageMiddleware } from "../middleware/upload.js";
import { pagination, paged } from "../utils/pagination.js";
import { serializeBooking, serializeListing } from "../utils/serialize.js";
import {
  bookingUpdateSchema,
  bookingsQuerySchema,
  listingCreateSchema,
  listingUpdateSchema,
  listingsQuerySchema,
  messageUpdateSchema,
  messagesQuerySchema,
} from "../validators/schemas.js";

const router = Router();

router.use(requireAuth);

router.post("/uploads", uploadImageMiddleware, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image uploaded (field: image)" });
  }

  const result = cloudinaryEnabled
    ? await uploadImage(req.file.buffer)
    : await storeImage(req.file.buffer, req.file.mimetype);

  res.status(201).json(result);
});

router.post("/uploads/signature", (_req, res) => {
  if (!cloudinaryEnabled) {
    return res.status(503).json({
      error: "Direct browser uploads need Cloudinary. Use /api/admin/uploads instead.",
    });
  }

  res.json(createUploadSignature());
});

// ---------------------------------------------------------------- listings
router.get(
  "/listings",
  validate(listingsQuerySchema, "query"),
  async (req, res) => {
    const { type, service, q, isActive } = req.validatedQuery;
    const { page, limit, skip } = pagination(req.validatedQuery);

    const where = {
      ...(type ? { type } : {}),
      ...(service ? { service } : {}),
      ...(isActive ? { isActive: isActive === "true" } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { country: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, listings] = await Promise.all([
      prisma.listing.count({ where }),
      prisma.listing.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    res.json(paged(listings.map(serializeListing), total, page, limit));
  }
);

router.get("/listings/:id", async (req, res) => {
  const listing = await prisma.listing.findUnique({ where: { id: req.params.id } });
  if (!listing) return res.status(404).json({ error: "Listing not found" });
  res.json(serializeListing(listing));
});

router.post("/listings", validate(listingCreateSchema), async (req, res) => {
  const listing = await prisma.listing.create({ data: req.body });
  res.status(201).json(serializeListing(listing));
});

router.patch("/listings/:id", validate(listingUpdateSchema), async (req, res) => {
  const existing = await prisma.listing.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Listing not found" });

  const listing = await prisma.listing.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json(serializeListing(listing));
});

router.delete("/listings/:id", async (req, res) => {
  const existing = await prisma.listing.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Listing not found" });

  await prisma.listing.delete({ where: { id: req.params.id } });
  res.json({ message: "Listing deleted" });
});

// ---------------------------------------------------------------- bookings
router.get(
  "/bookings",
  validate(bookingsQuerySchema, "query"),
  async (req, res) => {
    const { status, q } = req.validatedQuery;
    const { page, limit, skip } = pagination(req.validatedQuery);

    const where = {
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { reference: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [total, bookings] = await Promise.all([
      prisma.booking.count({ where }),
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          listing: { select: { id: true, title: true, type: true, country: true } },
        },
      }),
    ]);

    res.json(paged(bookings.map(serializeBooking), total, page, limit));
  }
);

router.get("/bookings/:id", async (req, res) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: {
      listing: { select: { id: true, title: true, type: true, country: true } },
    },
  });

  if (!booking) return res.status(404).json({ error: "Booking not found" });
  res.json(serializeBooking(booking));
});

router.patch("/bookings/:id", validate(bookingUpdateSchema), async (req, res) => {
  const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Booking not found" });

  const booking = await prisma.booking.update({
    where: { id: req.params.id },
    data: req.body,
    include: {
      listing: { select: { id: true, title: true, type: true, country: true } },
    },
  });

  res.json(serializeBooking(booking));
});

router.delete("/bookings/:id", async (req, res) => {
  const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Booking not found" });

  await prisma.booking.delete({ where: { id: req.params.id } });
  res.json({ message: "Booking deleted" });
});

// ---------------------------------------------------------------- messages
router.get(
  "/messages",
  validate(messagesQuerySchema, "query"),
  async (req, res) => {
    const { isRead } = req.validatedQuery;
    const { page, limit, skip } = pagination(req.validatedQuery);

    const where = isRead ? { isRead: isRead === "true" } : {};

    const [total, messages] = await Promise.all([
      prisma.message.count({ where }),
      prisma.message.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    res.json(paged(messages, total, page, limit));
  }
);

router.patch("/messages/:id", validate(messageUpdateSchema), async (req, res) => {
  const existing = await prisma.message.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Message not found" });

  const message = await prisma.message.update({
    where: { id: req.params.id },
    data: { isRead: req.body.isRead },
  });

  res.json(message);
});

router.delete("/messages/:id", async (req, res) => {
  const existing = await prisma.message.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Message not found" });

  await prisma.message.delete({ where: { id: req.params.id } });
  res.json({ message: "Message deleted" });
});

// ---------------------------------------------------------------- stats
router.get("/stats", async (_req, res) => {
  const [listingTotal, listingActive, listingsByType, bookingsByStatus, messageTotal, messageUnread, recentBookings] =
    await Promise.all([
      prisma.listing.count(),
      prisma.listing.count({ where: { isActive: true } }),
      prisma.listing.groupBy({ by: ["type"], _count: { _all: true } }),
      prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.message.count(),
      prisma.message.count({ where: { isRead: false } }),
      prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          listing: { select: { id: true, title: true, type: true, country: true } },
        },
      }),
    ]);

  const bookingCounts = Object.fromEntries(
    ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"].map((status) => [status, 0])
  );
  for (const row of bookingsByStatus) {
    bookingCounts[row.status] = row._count._all;
  }

  res.json({
    listings: {
      total: listingTotal,
      active: listingActive,
      byType: Object.fromEntries(listingsByType.map((row) => [row.type, row._count._all])),
    },
    bookings: {
      total: Object.values(bookingCounts).reduce((sum, n) => sum + n, 0),
      byStatus: bookingCounts,
      recent: recentBookings.map(serializeBooking),
    },
    messages: { total: messageTotal, unread: messageUnread },
  });
});

export default router;
