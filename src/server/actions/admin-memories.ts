"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { MemoryType, Prisma } from "@/generated/prisma/client";
import { safeAdminReturnPath, withAdminNotice } from "@/lib/admin/paths";
import { getAdminSession } from "@/lib/auth/guards";
import { revalidatePublicTags } from "@/lib/cache/revalidate";
import { MEMORIES_TAG } from "@/lib/cache/tags";
import { prisma } from "@/lib/db";
import {
  MEMORY_DEFAULT_IMAGE_HEIGHT,
  MEMORY_DEFAULT_IMAGE_WIDTH,
} from "@/lib/memory/constants";
import { isAllowedMemoryMediaUrl } from "@/lib/security/media";
import { assertSameOrigin } from "@/lib/security/origin";
import { deleteUnreferencedMemoryBlobs } from "@/lib/storage/memory-cleanup";
import { storeValidatedImage } from "@/lib/storage/upload-image";
import { verifyMemoryVideo } from "@/lib/storage/verify-video";
import { parseAdminId } from "@/lib/validation/admin";
import { memoryFormSchema } from "@/lib/validation/memory";
import type { AdminActionState } from "@/types/action";

const FALLBACK_PATH = "/admin/memory-kelas";
const INVALID_REQUEST_ERROR =
  "Permintaan tidak valid. Muat ulang halaman lalu coba lagi.";
const FORBIDDEN_ERROR = "Kamu tidak memiliki akses ke tindakan ini.";
const GENERIC_ERROR = "Terjadi kesalahan. Coba lagi nanti.";
const NOT_FOUND_ERROR = "Memory tidak ditemukan.";
const IMAGE_REQUIRED_ERROR = "Foto wajib diunggah.";
const POSTER_REQUIRED_ERROR =
  "Poster video wajib dibuat. Pilih frame lalu simpan ulang.";

const existingSelect = {
  id: true,
  type: true,
  mediaUrl: true,
  posterUrl: true,
  mimeType: true,
  sizeBytes: true,
  width: true,
  height: true,
  durationSeconds: true,
} satisfies Prisma.ClassMemorySelect;

type ExistingMemory = Prisma.ClassMemoryGetPayload<{
  select: typeof existingSelect;
}>;

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function revalidateMemoryPaths(): void {
  revalidatePublicTags([MEMORIES_TAG]);
  revalidatePath("/memory-kelas");
  revalidatePath("/");
  revalidatePath("/admin/memory-kelas");
}

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

export async function saveMemoryAction(
  _previousState: AdminActionState | undefined,
  formData: FormData,
): Promise<AdminActionState> {
  const returnTo = safeAdminReturnPath(
    getFormString(formData, "returnTo"),
    FALLBACK_PATH,
  );

  if (!(await getAdminSession())) {
    return { formError: FORBIDDEN_ERROR };
  }

  try {
    await assertSameOrigin();
  } catch {
    return { formError: INVALID_REQUEST_ERROR };
  }

  const parsed = memoryFormSchema.safeParse({
    memoryId: getFormString(formData, "memoryId"),
    type: getFormString(formData, "type"),
    title: getFormString(formData, "title"),
    caption: getFormString(formData, "caption"),
    takenAt: getFormString(formData, "takenAt"),
    mediaUrl: getFormString(formData, "mediaUrl"),
    posterUrl: getFormString(formData, "posterUrl"),
    width: getFormString(formData, "width"),
    height: getFormString(formData, "height"),
    durationSeconds: getFormString(formData, "durationSeconds"),
    mimeType: getFormString(formData, "mimeType"),
    isPublished: getFormString(formData, "isPublished"),
    sortOrder: getFormString(formData, "sortOrder"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  const memoryId = data.memoryId ? parseAdminId(data.memoryId) : null;

  if (data.memoryId && !memoryId) {
    return { formError: NOT_FOUND_ERROR };
  }

  let existing: ExistingMemory | null = null;

  if (memoryId) {
    try {
      existing = await prisma.classMemory.findUnique({
        where: { id: memoryId },
        select: existingSelect,
      });
    } catch (error) {
      console.error("Failed to load the memory before save.", error);

      return { formError: GENERIC_ERROR };
    }

    if (!existing) {
      return { formError: NOT_FOUND_ERROR };
    }
  }

  const mediaFile = formData.get("mediaFile");
  const posterFile = formData.get("posterFile");
  const hasMediaFile = isUploadedFile(mediaFile);
  const hasPosterFile = isUploadedFile(posterFile);

  let mediaUrl = data.mediaUrl;
  let posterUrl = data.posterUrl || null;
  let mimeType = data.mimeType;
  let sizeBytes = existing?.sizeBytes ?? null;
  let width = data.width;
  let height = data.height;
  let durationSeconds = data.durationSeconds;
  const uploadedUrls: string[] = [];
  let newVideoUrl: string | null = null;

  if (data.type === "IMAGE") {
    if (hasMediaFile) {
      const upload = await storeValidatedImage(mediaFile, "memory-image");

      if (!upload.ok) {
        return { formError: upload.error };
      }

      mediaUrl = upload.url;
      mimeType = upload.mimeType;
      sizeBytes = upload.sizeBytes;
      uploadedUrls.push(upload.url);
    } else if (mediaUrl) {
      if (!isAllowedMemoryMediaUrl(mediaUrl, "image")) {
        return {
          fieldErrors: { mediaUrl: ["Foto tidak valid. Unggah ulang fotonya."] },
        };
      }

      if (existing?.mediaUrl === mediaUrl) {
        mimeType = existing.mimeType;
        sizeBytes = existing.sizeBytes;
        width = width ?? existing.width;
        height = height ?? existing.height;
      }
    } else {
      return { fieldErrors: { mediaUrl: [IMAGE_REQUIRED_ERROR] } };
    }

    posterUrl = null;
    durationSeconds = null;
    width = width ?? MEMORY_DEFAULT_IMAGE_WIDTH;
    height = height ?? MEMORY_DEFAULT_IMAGE_HEIGHT;

    if (!mimeType) {
      mimeType = "image/webp";
    }
  } else {
    if (!mediaUrl) {
      return { fieldErrors: { mediaUrl: ["Video wajib diunggah."] } };
    }

    const isExistingVideo = existing?.mediaUrl === mediaUrl;
    const verification = await verifyMemoryVideo(mediaUrl);

    if (!verification.ok) {
      if (!isExistingVideo) {
        await deleteUnreferencedMemoryBlobs([mediaUrl]);
      }

      return { formError: verification.error };
    }

    if (!isExistingVideo) {
      newVideoUrl = mediaUrl;
    }

    mimeType = verification.video.mimeType;
    sizeBytes = verification.video.sizeBytes;

    if (isExistingVideo && existing) {
      width = width ?? existing.width;
      height = height ?? existing.height;
      durationSeconds = durationSeconds ?? existing.durationSeconds;
    }

    width = width ?? 1280;
    height = height ?? 720;

    if (hasPosterFile) {
      const upload = await storeValidatedImage(posterFile, "memory-poster");

      if (!upload.ok) {
        await deleteUnreferencedMemoryBlobs([...uploadedUrls, newVideoUrl]);

        return { formError: upload.error };
      }

      posterUrl = upload.url;
      uploadedUrls.push(upload.url);
    } else if (!posterUrl && isExistingVideo && existing) {
      posterUrl = existing.posterUrl;
    }

    if (!posterUrl || !isAllowedMemoryMediaUrl(posterUrl, "poster")) {
      await deleteUnreferencedMemoryBlobs([...uploadedUrls, newVideoUrl]);

      return { fieldErrors: { posterUrl: [POSTER_REQUIRED_ERROR] } };
    }

    if (
      durationSeconds === null ||
      durationSeconds <= 0 ||
      !Number.isFinite(durationSeconds)
    ) {
      await deleteUnreferencedMemoryBlobs([...uploadedUrls, newVideoUrl]);

      return {
        fieldErrors: {
          durationSeconds: ["Durasi video tidak terbaca. Pilih video lain."],
        },
      };
    }
  }

  const values = {
    type: data.type === "VIDEO" ? MemoryType.VIDEO : MemoryType.IMAGE,
    title: data.title,
    caption: data.caption.length > 0 ? data.caption : null,
    takenAt: new Date(`${data.takenAt}T00:00:00.000Z`),
    mediaUrl,
    posterUrl: data.type === "VIDEO" ? posterUrl : null,
    width,
    height,
    durationSeconds: data.type === "VIDEO" ? durationSeconds : null,
    mimeType,
    sizeBytes,
    isPublished: data.isPublished,
    sortOrder: data.sortOrder,
  };

  try {
    if (memoryId) {
      await prisma.classMemory.update({
        where: { id: memoryId },
        data: values,
        select: { id: true },
      });
    } else {
      await prisma.classMemory.create({
        data: values,
        select: { id: true },
      });
    }
  } catch (error) {
    // The database write failed, so freshly uploaded blobs are orphaned.
    await deleteUnreferencedMemoryBlobs([...uploadedUrls, newVideoUrl]);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return { formError: NOT_FOUND_ERROR };
    }

    console.error("Failed to save memory.", error);

    return { formError: GENERIC_ERROR };
  }

  if (existing) {
    const staleUrls: string[] = [];

    if (existing.mediaUrl !== mediaUrl) {
      staleUrls.push(existing.mediaUrl);
    }

    if (existing.posterUrl && existing.posterUrl !== posterUrl) {
      staleUrls.push(existing.posterUrl);
    }

    await deleteUnreferencedMemoryBlobs(staleUrls);
  }

  revalidateMemoryPaths();
  redirect(
    withAdminNotice(returnTo, memoryId ? "memory-updated" : "memory-created"),
  );
}

export async function deleteMemoryAction(formData: FormData): Promise<void> {
  const returnTo = safeAdminReturnPath(
    getFormString(formData, "returnTo"),
    FALLBACK_PATH,
  );

  if (!(await getAdminSession())) {
    redirect("/dashboard?notice=forbidden");
  }

  try {
    await assertSameOrigin();
  } catch {
    redirect(withAdminNotice(returnTo, "invalid"));
  }

  const memoryId = parseAdminId(getFormString(formData, "memoryId"));

  if (!memoryId) {
    redirect(withAdminNotice(returnTo, "memory-not-found"));
  }

  let notice = "memory-deleted";
  let urls: string[] = [];

  try {
    const memory = await prisma.classMemory.findUnique({
      where: { id: memoryId },
      select: { mediaUrl: true, posterUrl: true },
    });

    if (!memory) {
      notice = "memory-not-found";
    } else {
      urls = [memory.mediaUrl, memory.posterUrl].filter(
        (url): url is string => Boolean(url),
      );
      await prisma.classMemory.delete({ where: { id: memoryId } });
    }
  } catch (error) {
    console.error("Failed to delete memory.", error);
    notice = "error";
  }

  if (notice === "memory-deleted") {
    await deleteUnreferencedMemoryBlobs(urls);
  }

  revalidateMemoryPaths();
  redirect(withAdminNotice(returnTo, notice));
}

/**
 * Best-effort cleanup for videos/posters uploaded in the browser but never
 * saved. Blobs that are already referenced by a database row are never deleted.
 */
export async function discardMemoryUploadAction(
  urls: string[],
): Promise<{ ok: boolean }> {
  if (!(await getAdminSession())) {
    return { ok: false };
  }

  try {
    await assertSameOrigin();
  } catch {
    return { ok: false };
  }

  const candidates = Array.from(
    new Set(
      urls.filter((url): url is string => Boolean(url) && isAllowedMemoryMediaUrl(url)),
    ),
  );

  if (candidates.length === 0) {
    return { ok: false };
  }

  await deleteUnreferencedMemoryBlobs(candidates);

  return { ok: true };
}

