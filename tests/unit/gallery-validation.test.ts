import { describe, expect, it } from "vitest";

import {
  galleryPhotoFormSchema,
  parseGalleryPage,
} from "@/lib/validation/gallery";

const valid = {
  photoId: "",
  imagePath:
    "https://abc123.public.blob.vercel-storage.com/gallery/a/b.webp",
  description: "Kegiatan kelas",
  activityDate: "2026-11-20",
};

describe("galleryPhotoFormSchema", () => {
  it("accepts a valid photo", () => {
    expect(galleryPhotoFormSchema.safeParse(valid).success).toBe(true);
  });

  it("allows an empty image path when a new file is submitted", () => {
    expect(
      galleryPhotoFormSchema.safeParse({ ...valid, imagePath: "" }).success,
    ).toBe(true);
  });

  it("rejects a non-Blob image path", () => {
    expect(
      galleryPhotoFormSchema.safeParse({
        ...valid,
        imagePath: "https://example.com/foto.webp",
      }).success,
    ).toBe(false);
  });

  it("rejects a short description", () => {
    expect(
      galleryPhotoFormSchema.safeParse({ ...valid, description: "ab" }).success,
    ).toBe(false);
  });

  it("rejects an impossible date", () => {
    expect(
      galleryPhotoFormSchema.safeParse({
        ...valid,
        activityDate: "2026-02-31",
      }).success,
    ).toBe(false);
  });
});

describe("parseGalleryPage", () => {
  it("defaults to page 1", () => {
    expect(parseGalleryPage(undefined)).toBe(1);
    expect(parseGalleryPage("abc")).toBe(1);
    expect(parseGalleryPage("0")).toBe(1);
  });

  it("parses a valid page", () => {
    expect(parseGalleryPage("3")).toBe(3);
    expect(parseGalleryPage(["4", "5"])).toBe(4);
  });
});
