import { expect, it } from "vitest";
import { MAX_IMAGE_SIZE, matchesImageSignature, validateImage } from "./media-upload";

it("rejects unsupported, empty and oversized images", () => {
  expect(validateImage({ type: "image/svg+xml", size: 50 })).toBeTruthy();
  expect(validateImage({ type: "image/png", size: 0 })).toBeTruthy();
  expect(validateImage({ type: "image/png", size: MAX_IMAGE_SIZE + 1 })).toBeTruthy();
  expect(validateImage({ type: "image/png", size: 100 })).toBeNull();
});
it("checks actual image signatures", () => {
  expect(matchesImageSignature(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), "image/png")).toBe(true);
  expect(matchesImageSignature(new Uint8Array([255, 216, 255]), "image/jpeg")).toBe(true);
  expect(matchesImageSignature(new TextEncoder().encode("RIFFxxxxWEBP"), "image/webp")).toBe(true);
  expect(matchesImageSignature(new TextEncoder().encode("not an image"), "image/png")).toBe(false);
});