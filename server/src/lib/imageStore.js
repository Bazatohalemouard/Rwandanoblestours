import { prisma } from "./prisma.js";

/**
 * Store an uploaded image in the database. This is the fallback used when
 * Cloudinary is not configured, so admin uploads still work out of the box.
 */
export async function storeImage(buffer, mimeType) {
  const image = await prisma.uploadedImage.create({
    data: {
      mimeType: mimeType || "application/octet-stream",
      size: buffer.length,
      data: buffer,
    },
    select: { id: true },
  });

  return {
    url: `/api/images/${image.id}`,
    publicId: `db:${image.id}`,
  };
}
