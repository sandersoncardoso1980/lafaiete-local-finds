import { describe, expect, it } from "vitest";
import { validateMerchantImageFiles } from "@/lib/merchant-images";

describe("Imagem única do produto", () => {
  it("aceita somente uma imagem de produto e rejeita duas", () => {
    const image = { type: "image/jpeg", size: 1024 };
    expect(validateMerchantImageFiles([image])).toBe(image);
    expect(() => validateMerchantImageFiles([image, image])).toThrow("somente uma imagem");
  });
});