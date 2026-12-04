import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";

export const cloudinaryEnabled = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export function createUploadSignature() {
  if (!cloudinaryEnabled) {
    throw Object.assign(new Error("Cloudinary is not configured"), { status: 503 });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = env.cloudinary.folder;
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    env.cloudinary.apiSecret
  );

  return {
    cloudName: env.cloudinary.cloudName,
    apiKey: env.cloudinary.apiKey,
    timestamp,
    folder,
    signature,
  };
}

export async function uploadImage(buffer, folder = env.cloudinary.folder) {
  if (!cloudinaryEnabled) {
    throw Object.assign(new Error("Cloudinary is not configured"), { status: 503 });
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        // Always create a fresh asset so an upload can never reuse an older
        // image URL with the same filename.
        public_id: `${Date.now()}-${randomUUID().slice(0, 8)}`,
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}
