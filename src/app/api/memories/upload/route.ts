import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/guards";
import {
  isMemoryUploadRateLimited,
  recordMemoryUpload,
} from "@/lib/auth/rate-limit";
import { env } from "@/lib/env";
import { MEMORY_VIDEO_CONTENT_TYPES } from "@/lib/security/media";
import { assertSameOrigin } from "@/lib/security/origin";

const INVALID_REQUEST = "Permintaan unggah tidak valid.";
const FORBIDDEN = "Kamu tidak memiliki akses untuk mengunggah video.";
const RATE_LIMITED = "Terlalu banyak unggahan. Coba lagi nanti.";
const STORAGE_ERROR = "Penyimpanan video belum dikonfigurasi.";
const VIDEO_PATH = /^memories\/videos\/[a-zA-Z0-9._-]+\.(?:mp4|webm)$/;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Issues short-lived Vercel Blob client tokens for video uploads.
 *
 * Videos never pass through this route: the browser posts the file straight to
 * Vercel Blob, which keeps us under the ~4.5 MB Server Action limit. The route
 * still requires an admin session, a same-origin request, and a pathname inside
 * `memories/videos/`. The database row is written later by a Server Action after
 * the server re-verifies the uploaded blob.
 */
export async function POST(request: Request) {
  const auth = await requireAdminApi();

  if (!auth.ok) {
    return jsonError(auth.status === 401 ? "Masuk sebagai admin dulu." : FORBIDDEN, auth.status);
  }

  try {
    await assertSameOrigin();
  } catch {
    return jsonError(INVALID_REQUEST, 403);
  }

  if (await isMemoryUploadRateLimited(auth.session.user.id)) {
    return jsonError(RATE_LIMITED, 429);
  }

  const token = env.BLOB_READ_WRITE_TOKEN;

  if (!token) {
    return jsonError(STORAGE_ERROR, 503);
  }

  let body: HandleUploadBody;

  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return jsonError(INVALID_REQUEST, 400);
  }

  try {
    const result = await handleUpload({
      token,
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        if (!VIDEO_PATH.test(pathname) || pathname.includes("..")) {
          throw new Error("Path video tidak valid.");
        }

        return {
          allowedContentTypes: [...MEMORY_VIDEO_CONTENT_TYPES],
          maximumSizeInBytes: env.MEMORY_MAX_VIDEO_MB * 1024 * 1024,
          addRandomSuffix: true,
          allowOverwrite: false,
          cacheControlMaxAge: 31_536_000,
        };
      },
      onUploadCompleted: async () => {
        // Upload-completed callbacks do not reach localhost, so the database
        // row is created by the Server Action after the client finishes.
      },
    });

    if (result.type === "blob.generate-client-token") {
      await recordMemoryUpload(auth.session.user.id);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to issue a memory video upload token.", error);

    return jsonError(INVALID_REQUEST, 400);
  }
}
