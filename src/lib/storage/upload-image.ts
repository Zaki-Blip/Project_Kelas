import "server-only";

import { randomUUID } from "node:crypto";

import { put } from "@vercel/blob";

import { env } from "@/lib/env";
import {
  detectImageType,
  IMAGE_EXTENSION,
  IMAGE_MIME,
  type RasterImageType,
} from "@/lib/security/magic-bytes";

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME = new Set(Object.values(IMAGE_MIME));
export const INVALID_IMAGE_ERROR =
  "Gambar tidak valid. Gunakan JPEG, PNG, atau WebP maksimal 3 MB.";
export const STORAGE_ERROR = "Penyimpanan gambar belum dikonfigurasi.";
export const UPLOAD_ERROR = "Gagal mengunggah gambar. Coba lagi.";

export type UploadScope =
  | "projects"
  | "profiles"
  | "memory-image"
  | "memory-poster";

/** Blob folder for each upload scope. */
const UPLOAD_PREFIX: Record<UploadScope, string> = {
  projects: "projects",
  profiles: "profiles",
  "memory-image": "memories/images",
  "memory-poster": "memories/posters",
};

export type StoreImageResult =
  | { ok: true; url: string; mimeType: string; sizeBytes: number }
  | { ok: false; error: string };

export function parseUploadScope(value: FormDataEntryValue | null): UploadScope {
  if (
    value === "profiles" ||
    value === "memory-image" ||
    value === "memory-poster"
  ) {
    return value;
  }

  return "projects";
}

/** Validates the browser-declared type and size before reading the file bytes. */
export function validateImageFile(file: File): string | null {
  if (!(file instanceof File)) {
    return INVALID_IMAGE_ERROR;
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES || !ALLOWED_IMAGE_MIME.has(file.type)) {
    return INVALID_IMAGE_ERROR;
  }

  return null;
}

function extensionFor(type: RasterImageType): string {
  return IMAGE_EXTENSION[type];
}

/**
 * Validates an uploaded image on the server and stores it in Vercel Blob.
 *
 * The browser-provided MIME type and filename are not trusted: the real type
 * comes from the file's magic bytes, and the extension is derived from it.
 */
export async function storeValidatedImage(
  file: File,
  scope: UploadScope,
): Promise<StoreImageResult> {
  const token = env.BLOB_READ_WRITE_TOKEN;

  if (!token) {
    return { ok: false, error: STORAGE_ERROR };
  }

  if (!(file instanceof File)) {
    return { ok: false, error: INVALID_IMAGE_ERROR };
  }

  const validation = validateImageFile(file);

  if (validation) {
    return { ok: false, error: validation };
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const detectedType = detectImageType(bytes);

    if (!detectedType || IMAGE_MIME[detectedType] !== file.type) {
      return { ok: false, error: INVALID_IMAGE_ERROR };
    }

    const pathname = `${UPLOAD_PREFIX[scope]}/${randomUUID()}/${randomUUID()}.${extensionFor(detectedType)}`;
    const blob = await put(pathname, Buffer.from(bytes), {
      access: "public",
      token,
      contentType: IMAGE_MIME[detectedType],
      addRandomSuffix: false,
    });

    return {
      ok: true,
      url: blob.url,
      mimeType: IMAGE_MIME[detectedType],
      sizeBytes: bytes.byteLength,
    };
  } catch (error) {
    console.error("Failed to upload image to Blob.", error);

    return { ok: false, error: UPLOAD_ERROR };
  }
}
