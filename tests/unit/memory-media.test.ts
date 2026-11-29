import { describe, expect, it } from "vitest";

import { detectVideoType } from "@/lib/security/magic-bytes";
import {
  getMemoryMediaKind,
  isAllowedMemoryMediaUrl,
  isMemoryBlobUrl,
} from "@/lib/security/media";

const base = "https://abc123.public.blob.vercel-storage.com";

describe("detectVideoType", () => {
  it("detects MP4 by the ftyp box at bytes 4-7", () => {
    const bytes = new Uint8Array([
      0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d,
    ]);

    expect(detectVideoType(bytes)).toBe("mp4");
  });

  it("detects WebM by the EBML magic bytes", () => {
    expect(
      detectVideoType(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x86])),
    ).toBe("webm");
  });

  it("rejects images, short buffers, and text", () => {
    expect(detectVideoType(new Uint8Array([0xff, 0xd8, 0xff]))).toBeNull();
    expect(detectVideoType(new Uint8Array([0x1a, 0x45]))).toBeNull();
    expect(detectVideoType(new TextEncoder().encode("<script>"))).toBeNull();
  });
});

describe("memory media URL allowlist", () => {
  it("accepts the right Blob folder for each kind", () => {
    expect(isAllowedMemoryMediaUrl(`${base}/memories/videos/a.mp4`, "video")).toBe(true);
    expect(isAllowedMemoryMediaUrl(`${base}/memories/posters/a.webp`, "poster")).toBe(true);
    expect(isAllowedMemoryMediaUrl(`${base}/memories/images/a.webp`, "image")).toBe(true);
    expect(isAllowedMemoryMediaUrl(`${base}/memories/videos/a.mp4`)).toBe(true);
  });

  it("rejects the wrong folder, host, or protocol", () => {
    expect(isAllowedMemoryMediaUrl(`${base}/memories/videos/a.mp4`, "poster")).toBe(false);
    expect(isAllowedMemoryMediaUrl(`${base}/gallery/a.webp`)).toBe(false);
    expect(isAllowedMemoryMediaUrl(`http://abc.public.blob.vercel-storage.com/memories/videos/a.mp4`)).toBe(false);
    expect(isAllowedMemoryMediaUrl("https://evil.com/memories/videos/a.mp4")).toBe(false);
    expect(isAllowedMemoryMediaUrl(`${base}/memories/videos/../a.mp4`)).toBe(false);
  });

  it("accepts local seed memory images only", () => {
    expect(isAllowedMemoryMediaUrl("/seed/memories/foto-kelas.webp", "image")).toBe(true);
    expect(isAllowedMemoryMediaUrl("/seed/memories/foto-kelas.webp")).toBe(true);
    expect(isAllowedMemoryMediaUrl("/seed/memories/foto-kelas.webp", "poster")).toBe(false);
    expect(isAllowedMemoryMediaUrl("/seed/memories/foto-kelas.gif")).toBe(false);
    expect(isAllowedMemoryMediaUrl("/seed/profiles/budi.png")).toBe(false);
  });

  it("classifies blob folders and only treats blob memories as cleanable", () => {
    expect(getMemoryMediaKind(`${base}/memories/videos/a.mp4`)).toBe("video");
    expect(getMemoryMediaKind(`${base}/memories/posters/a.webp`)).toBe("poster");
    expect(getMemoryMediaKind(`${base}/memories/images/a.webp`)).toBe("image");
    expect(getMemoryMediaKind("/seed/memories/foto-kelas.webp")).toBeNull();
    expect(isMemoryBlobUrl(`${base}/memories/videos/a.mp4`)).toBe(true);
    expect(isMemoryBlobUrl("/seed/memories/foto-kelas.webp")).toBe(false);
  });
});
