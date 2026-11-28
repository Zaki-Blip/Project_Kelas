"use server";

import { del } from "@vercel/blob";

import { getAdminSession } from "@/lib/auth/guards";
import { env } from "@/lib/env";
import { isBlobUrl } from "@/lib/security/images";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  INVALID_IMAGE_ERROR,
  parseUploadScope,
  storeValidatedImage,
} from "@/lib/storage/upload-image";
import type { UploadScope } from "@/lib/storage/upload-image";

const INVALID_REQUEST_ERROR = "Permintaan tidak valid. Muat ulang halaman lalu coba lagi.";
const FORBIDDEN_ERROR = "Kamu tidak memiliki akses ke tindakan ini.";

export type { UploadScope } from "@/lib/storage/upload-image";

export type UploadActionResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function uploadImageAction(formData: FormData): Promise<UploadActionResult> {
  if (!(await getAdminSession())) {
    return { ok: false, error: FORBIDDEN_ERROR };
  }

  try {
    await assertSameOrigin();
  } catch {
    return { ok: false, error: INVALID_REQUEST_ERROR };
  }

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return { ok: false, error: INVALID_IMAGE_ERROR };
  }

  const scope: UploadScope = parseUploadScope(formData.get("scope"));

  return storeValidatedImage(file, scope);
}

export async function discardUploadAction(url: string): Promise<{ ok: boolean }> {
  if (!(await getAdminSession())) {
    return { ok: false };
  }

  try {
    await assertSameOrigin();
  } catch {
    return { ok: false };
  }

  const token = env.BLOB_READ_WRITE_TOKEN;

  if (!token || !isBlobUrl(url)) {
    return { ok: false };
  }

  try {
    await del(url, { token });

    return { ok: true };
  } catch (error) {
    console.error("Failed to discard uploaded image.", error);

    return { ok: false };
  }
}
