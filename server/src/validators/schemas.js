import { z } from "zod";

const emptyToNull = (value) =>
  typeof value === "string" && value.trim() === "" ? null : value;

const optionalString = (max = 500) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable().optional());

const imageUrlValue = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => value.startsWith("/") || /^https?:\/\/\S+$/i.test(value),
    "Must be a valid URL or a path starting with /"
  );

const optionalImageUrl = z.preprocess(
  emptyToNull,
  imageUrlValue.nullable().optional()
);

export const listingTypeSchema = z.enum([
  "TRIP",
  "HOTEL",
  "CAR_RENTAL",
  "TRANSFER",
  "OTHER",
]);

export const bookingStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
]);

const itineraryDaySchema = z
  .object({
    day: z.union([z.number().int(), z.string().trim().max(20)]),
    title: z.string().trim().max(300).optional(),
    desc: z.string().trim().max(2000).optional(),
  })
  .passthrough();

export const listingCreateSchema = z.object({
  type: listingTypeSchema.default("TRIP"),
  service: optionalString(60),
  title: z.string().trim().min(1).max(200),
  subtitle: optionalString(2000),
  country: z.string().trim().max(120).default(""),
  price: z.coerce.number().min(0).max(99999999).default(0),
  currency: z.string().trim().min(3).max(8).default("USD"),
  duration: optionalString(120),
  groupSize: optionalString(120),
  difficulty: optionalString(120),
  badge: optionalString(120),
  image: optionalImageUrl,
  gallery: z.array(imageUrlValue).max(50).default([]),
  categories: z.array(z.string().trim().min(1).max(100)).max(50).default([]),
  highlights: z.array(z.string().trim().min(1).max(500)).max(100).default([]),
  itinerary: z.array(itineraryDaySchema).max(100).default([]),
  extra: z.record(z.any()).nullable().optional(),
  rating: z.coerce.number().min(0).max(5).default(0),
  reviews: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const listingUpdateSchema = listingCreateSchema.partial();

export const bookingInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(60).optional(),
  nationality: z.string().trim().max(120).optional(),
  travelers: z.coerce.number().int().min(1).max(100).default(1),
  start_date: z.string().trim().max(40).optional(),
  accommodation: z.string().trim().max(500).optional(),
  dietary_needs: z.string().trim().max(1000).optional(),
  special_requests: z.string().trim().max(2000).optional(),
  // Extra context sent by the frontend (used for admin email / listing lookup)
  service: z.string().trim().max(120).optional(),
  booking_date: z.string().trim().max(40).optional(),
  trip_title: z.string().trim().max(300).optional(),
  trip_duration: z.string().trim().max(120).optional(),
  trip_country: z.string().trim().max(120).optional(),
  trip_price: z.union([z.string(), z.number()]).optional(),
  trip_currency: z.string().trim().max(8).optional(),
  first_name: z.string().trim().max(100).optional(),
  last_name: z.string().trim().max(100).optional(),
  listing_id: z.string().trim().max(60).optional(),
});

export const trackBookingSchema = z.object({
  reference: z.string().trim().min(3).max(60),
  email: z.string().trim().toLowerCase().email().max(200),
});

export const messageInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(60).optional(),
  message: z.string().trim().min(5).max(5000),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
});

export const newPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10).max(500),
  password: newPasswordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: newPasswordSchema,
});

export const bookingUpdateSchema = z
  .object({
    status: bookingStatusSchema.optional(),
    adminNote: z.preprocess(
      emptyToNull,
      z.string().trim().max(5000).nullable().optional()
    ),
  })
  .refine((data) => data.status !== undefined || data.adminNote !== undefined, {
    message: "Provide status or adminNote",
  });

export const messageUpdateSchema = z.object({
  isRead: z.boolean(),
});

export const listingsQuerySchema = z.object({
  type: listingTypeSchema.optional(),
  service: optionalString(60),
  q: z.string().trim().max(200).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const publicListingsQuerySchema = z.object({
  type: listingTypeSchema.optional(),
  service: optionalString(60),
});

export const bookingsQuerySchema = z.object({
  status: bookingStatusSchema.optional(),
  q: z.string().trim().max(200).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const messagesQuerySchema = z.object({
  isRead: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const idParamSchema = z.object({
  id: z.string().trim().min(1).max(100),
});
