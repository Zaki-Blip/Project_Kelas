import "server-only";

import { head } from "@vercel/blob";

import { env } from "@/lib/env";
import {
  ALLOWED_VIDEO_MIME,
  detectVideoType,
  VIDEO_MIME,
  type VideoType,
} from "@/lib/security/magic-bytes";
import { isAllowedMemoryMediaUrl } from "@/lib/security/media";

const INVALID_VIDEO_ERROR =
  "Video tidak valid. Gunakan MP4 atau WebM yang diunggah lewat form Memory.";
const STORAGE_ERROR = "Penyimpanan video belum dikonfigurasi.";
const NOT_FOUND_ERROR = "Video yang diunggah tidak ditemukan di penyimpanan.";
const TOO_LARGE_ERROR = "Ukuran video melebihi batas yang diizinkan.";

export type VerifiedVideo = {
  sizeBytes: number;
  mimeType: string;
  videoType: VideoType;
};

export type VerifyVideoResult =
  | { ok: true; video: VerifiedVideo }
  | { ok: false; error: string };

function maxVideoBytes(): number {
  return env.MEMORY_MAX_VIDEO_MB * 1024 * 1024;
}

async function readFirstBytes(url: string, length = 16): Promise<Uint8Array> {
  const response = await fetch(url, {
    headers: { Range: `bytes=0-${length - 1}` },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Range request failed with ${response.status}.`);
  }

  if (!response.body) {
    return new Uint8Array(await response.arrayBuffer()).slice(0, length);
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < length) {
      const { done, value } = await reader.read();

      if (done || !value) {
        break;
      }

      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  const bytes = new Uint8Array(total);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return bytes.slice(0, length);
}

/**
 * Server-side trust check for a browser-uploaded video.
 *
 * The client uploads straight to Vercel Blob, so the Server Action only sees a
 * URL. We confirm the object exists on our Blob host, respects the size and
 * content-type limits, and really starts with MP4/WebM magic bytes before the
 * database row is written.
 */
export async function verifyMemoryVideo(
  url: string,
): Promise<VerifyVideoResult> {
  if (!isAllowedMemoryMediaUrl(url, "video")) {
    return { ok: false, error: INVALID_VIDEO_ERROR };
  }

  const token = env.BLOB_READ_WRITE_TOKEN;

  if (!token) {
    return { ok: false, error: STORAGE_ERROR };
  }

  let meta: Awaited<ReturnType<typeof head>>;

  try {
    meta = await head(url, { token });
  } catch (error) {
    console.error("Failed to read uploaded video metadata.", error);

    return { ok: false, error: NOT_FOUND_ERROR };
  }

  if (!meta.size || meta.size <= 0) {
    return { ok: false, error: INVALID_VIDEO_ERROR };
  }

  if (meta.size > maxVideoBytes()) {
    return { ok: false, error: TOO_LARGE_ERROR };
  }

  if (!ALLOWED_VIDEO_MIME.includes(meta.contentType as (typeof ALLOWED_VIDEO_MIME)[number])) {
    return { ok: false, error: INVALID_VIDEO_ERROR };
  }

  try {
    const firstBytes = await readFirstBytes(url);
    const videoType = detectVideoType(firstBytes);

    if (!videoType || VIDEO_MIME[videoType] !== meta.contentType) {
      return { ok: false, error: INVALID_VIDEO_ERROR };
    }

    return {
      ok: true,
      video: {
        sizeBytes: meta.size,
        mimeType: meta.contentType,
        videoType,
      },
    };
  } catch (error) {
    console.error("Failed to verify video magic bytes.", error);

    return { ok: false, error: INVALID_VIDEO_ERROR };
  }
}
