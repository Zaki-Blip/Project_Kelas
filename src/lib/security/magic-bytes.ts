export type RasterImageType = "jpeg" | "png" | "webp";
export type VideoType = "mp4" | "webm";

export const IMAGE_MIME: Record<RasterImageType, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const IMAGE_EXTENSION: Record<RasterImageType, string> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

export const VIDEO_MIME: Record<VideoType, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
};

export const VIDEO_EXTENSION: Record<VideoType, string> = {
  mp4: "mp4",
  webm: "webm",
};

export const ALLOWED_VIDEO_MIME = Object.values(VIDEO_MIME);

/**
 * Detects the real image type from its leading bytes. The browser-provided
 * MIME type is not trusted on its own.
 */
export function detectImageType(bytes: Uint8Array): RasterImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  return null;
}

/**
 * Detects the real video type from its leading bytes.
 *
 * MP4/MOV files place the `ftyp` box type at bytes 4-7. WebM (Matroska) starts
 * with the EBML header `1A 45 DF A3`. Only 16 bytes are fetched from Blob, so
 * this function never needs the whole file.
 */
export function detectVideoType(bytes: Uint8Array): VideoType | null {
  if (
    bytes.length >= 8 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return "mp4";
  }

  if (
    bytes.length >= 4 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return "webm";
  }

  return null;
}
