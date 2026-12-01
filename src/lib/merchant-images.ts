export const MERCHANT_IMAGE_BUCKET = "merchant-images";
export const MERCHANT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_MERCHANT_IMAGE_BYTES = 5 * 1024 * 1024;

/** Both the cover and every listing have a single image slot, never a gallery. */
export function validateMerchantImageFiles(files: readonly { type: string; size: number }[]) {
  if (files.length !== 1) throw new Error("Selecione somente uma imagem.");
  const file = files[0];
  if (!file || !MERCHANT_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Escolha uma imagem JPG, PNG ou WebP.");
  }
  if (file.size > MAX_MERCHANT_IMAGE_BYTES) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }
  return file;
}