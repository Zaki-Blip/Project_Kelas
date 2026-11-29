import { describe, expect, it } from "vitest";

import {
  memoryFormSchema,
  parseMemoryPage,
  parseMemoryTypeFilter,
} from "@/lib/validation/memory";

const imageUrl = "https://abc123.public.blob.vercel-storage.com/memories/images/a.webp";
const videoUrl = "https://abc123.public.blob.vercel-storage.com/memories/videos/a.mp4";
const posterUrl = "https://abc123.public.blob.vercel-storage.com/memories/posters/a.webp";

const baseImage = {
  memoryId: "",
  type: "IMAGE",
  title: "Foto kelas",
  caption: "Kegiatan kelas",
  takenAt: "2026-11-20",
  mediaUrl: imageUrl,
  posterUrl: "",
  width: "1600",
  height: "1200",
  durationSeconds: "",
  mimeType: "image/webp",
  isPublished: "on",
  sortOrder: "0",
};

const baseVideo = {
  ...baseImage,
  type: "VIDEO",
  mediaUrl: videoUrl,
  posterUrl,
  width: "1280",
  height: "720",
  durationSeconds: "90",
  mimeType: "video/mp4",
};

describe("memoryFormSchema", () => {
  it("accepts a valid image memory", () => {
    expect(memoryFormSchema.safeParse(baseImage).success).toBe(true);
  });

  it("accepts a valid video memory", () => {
    expect(memoryFormSchema.safeParse(baseVideo).success).toBe(true);
  });

  it("accepts an empty poster when a new poster file is uploaded", () => {
    // The Server Action enforces that a poster file or an existing poster URL
    // is present; the URL schema cannot see multipart files.
    const result = memoryFormSchema.safeParse({ ...baseVideo, posterUrl: "" });

    expect(result.success).toBe(true);
  });

  it("rejects a video media URL outside memories/videos", () => {
    const result = memoryFormSchema.safeParse({
      ...baseVideo,
      mediaUrl: posterUrl,
    });

    expect(result.success).toBe(false);
  });

  it("rejects a poster on an image memory", () => {
    const result = memoryFormSchema.safeParse({
      ...baseImage,
      posterUrl,
    });

    expect(result.success).toBe(false);
  });

  it("accepts seed memory photos and rejects other seed folders", () => {
    expect(
      memoryFormSchema.safeParse({
        ...baseImage,
        mediaUrl: "/seed/memories/foto-kelas.webp",
      }).success,
    ).toBe(true);

    expect(
      memoryFormSchema.safeParse({
        ...baseImage,
        mediaUrl: "/seed/profiles/budi.png",
      }).success,
    ).toBe(false);

    expect(
      memoryFormSchema.safeParse({
        ...baseImage,
        mediaUrl: "/seed/memories/../evil.webp",
      }).success,
    ).toBe(false);
  });

  it("rejects empty titles, impossible dates, and missing duration", () => {
    expect(
      memoryFormSchema.safeParse({ ...baseImage, title: "ab" }).success,
    ).toBe(false);
    expect(
      memoryFormSchema.safeParse({ ...baseImage, takenAt: "2026-02-31" }).success,
    ).toBe(false);
    expect(
      memoryFormSchema.safeParse({ ...baseVideo, durationSeconds: "" }).success,
    ).toBe(false);
  });

  it("rejects media URLs on foreign hosts and seed galleries", () => {
    expect(
      memoryFormSchema.safeParse({
        ...baseImage,
        mediaUrl: "https://example.com/memories/images/a.webp",
      }).success,
    ).toBe(false);
    expect(
      memoryFormSchema.safeParse({
        ...baseImage,
        mediaUrl: "/seed/thumbnails/kasirkita.png",
      }).success,
    ).toBe(false);
  });
});

describe("memory pagination and filter parsing", () => {
  it("defaults to page 1 for invalid values", () => {
    expect(parseMemoryPage(undefined)).toBe(1);
    expect(parseMemoryPage("abc")).toBe(1);
    expect(parseMemoryPage("0")).toBe(1);
    expect(parseMemoryPage("3")).toBe(3);
    expect(parseMemoryPage(["4", "5"])).toBe(4);
  });

  it("maps the admin type filter", () => {
    expect(parseMemoryTypeFilter(undefined)).toBe("all");
    expect(parseMemoryTypeFilter("foto")).toBe("IMAGE");
    expect(parseMemoryTypeFilter("video")).toBe("VIDEO");
    expect(parseMemoryTypeFilter("lain")).toBe("all");
  });
});
