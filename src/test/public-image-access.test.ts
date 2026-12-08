import { describe, expect, it } from "vitest";
import { publicImagePath, requirePublishedImageReference } from "@/lib/public-image-access";

describe("Public image authorization", () => {
  it("denies signing uploads not linked to a store or listing", () => {
    expect(() => requirePublishedImageReference(0, 0)).toThrow("Foto indisponível.");
  });
  it("allows an exact saved store image reference", () => {
    expect(() => requirePublishedImageReference(1, 0)).not.toThrow();
  });
  it("allows an exact saved listing image reference", () => {
    expect(() => requirePublishedImageReference(0, 1)).not.toThrow();
  });
  it("rejects traversal and arbitrary file paths", () => {
    expect(publicImagePath.safeParse("../private.pdf").success).toBe(false);
    expect(publicImagePath.safeParse("00000000-0000-0000-0000-000000000001/00000000-0000-0000-0000-000000000002.jpg").success).toBe(true);
  });
});