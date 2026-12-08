import { z } from "zod";

export const publicImagePath = z
  .string()
  .max(200)
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i,
  );

/** An upload is public only after an exact reference is saved in the directory. */
export function requirePublishedImageReference(
  storeCount: number,
  listingCount: number,
  logoCount = 0,
) {
  if (storeCount === 0 && listingCount === 0 && logoCount === 0) {
    throw new Error("Foto indisponível.");
  }
}

export const PUBLIC_IMAGE_URL_SECONDS = 600;
