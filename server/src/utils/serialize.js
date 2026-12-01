export function serializeTrip(listing) {
  return {
    id: listing.id,
    title: listing.title,
    subtitle: listing.subtitle,
    duration: listing.duration,
    groupSize: listing.groupSize,
    difficulty: listing.difficulty,
    price: Number(listing.price),
    currency: listing.currency,
    country: listing.country,
    category: listing.categories,
    image: listing.image,
    highlights: listing.highlights,
    itinerary: listing.itinerary,
    rating: listing.rating,
    reviews: listing.reviews,
    badge: listing.badge,
  };
}

export function serializeListing(listing) {
  return {
    id: listing.id,
    type: listing.type,
    service: listing.service,
    title: listing.title,
    subtitle: listing.subtitle,
    country: listing.country,
    price: Number(listing.price),
    currency: listing.currency,
    duration: listing.duration,
    groupSize: listing.groupSize,
    difficulty: listing.difficulty,
    badge: listing.badge,
    image: listing.image,
    gallery: listing.gallery,
    categories: listing.categories,
    highlights: listing.highlights,
    itinerary: listing.itinerary,
    extra: listing.extra,
    rating: listing.rating,
    reviews: listing.reviews,
    isActive: listing.isActive,
    createdAt: listing.createdAt,
  };
}

export function serializeBooking(booking) {
  return {
    ...booking,
    listing: booking.listing
      ? {
          id: booking.listing.id,
          title: booking.listing.title,
          type: booking.listing.type,
          country: booking.listing.country,
        }
      : null,
  };
}
