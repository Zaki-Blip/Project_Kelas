"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { Prisma } from "@/generated/prisma/client";
import { safeAdminReturnPath, withAdminNotice } from "@/lib/admin/paths";
import { getAdminSession } from "@/lib/auth/guards";
import { revalidatePublicTags } from "@/lib/cache/revalidate";
import { GALLERY_TAG } from "@/lib/cache/tags";
import { prisma } from "@/lib/db";
import { assertSameOrigin } from "@/lib/security/origin";
import { deleteBlobsBestEffort } from "@/lib/storage/blob";
import { storeValidatedImage } from "@/lib/storage/upload-image";
import { parseAdminId } from "@/lib/validation/admin";
import { galleryPhotoFormSchema } from "@/lib/validation/gallery";
import type { AdminActionState } from "@/types/action";

const FALLBACK_PATH = "/admin/galeri-kelas";
const INVALID_REQUEST_ERROR =
  "Permintaan tidak valid. Muat ulang halaman lalu coba lagi.";
const FORBIDDEN_ERROR = "Kamu tidak memiliki akses ke tindakan ini.";
const GENERIC_ERROR = "Terjadi kesalahan. Coba lagi nanti.";
const NOT_FOUND_ERROR = "Foto tidak ditemukan.";

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function revalidateGalleryPaths(): void {
  revalidatePublicTags([GALLERY_TAG]);
  revalidatePath("/galeri-kelas");
  revalidatePath("/admin/galeri-kelas");
}

export async function saveGalleryPhotoAction(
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

  const parsed = galleryPhotoFormSchema.safeParse({
    photoId: getFormString(formData, "photoId"),
    imagePath: getFormString(formData, "imagePath"),
    description: getFormString(formData, "description"),
    activityDate: getFormString(formData, "activityDate"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;
  const photoId = data.photoId ? parseAdminId(data.photoId) : null;

  if (data.photoId && !photoId) {
    return { formError: NOT_FOUND_ERROR };
  }

  let existing: { imagePath: string } | null = null;

  if (photoId) {
    try {
      existing = await prisma.classGalleryPhoto.findUnique({
        where: { id: photoId },
        select: { imagePath: true },
      });
    } catch (error) {
      console.error("Failed to prepare gallery photo save.", error);

      return { formError: GENERIC_ERROR };
    }

    if (!existing) {
      return { formError: NOT_FOUND_ERROR };
    }
  }

  const file = formData.get("file");
  const hasNewFile = file instanceof File && file.size > 0;
  let imagePath = data.imagePath;

  if (hasNewFile) {
    const upload = await storeValidatedImage(file, "gallery");

    if (!upload.ok) {
      return { formError: upload.error };
    }

    imagePath = upload.url;
  } else if (!imagePath) {
    return { fieldErrors: { imagePath: ["Foto wajib diunggah."] } };
  }

  const values = {
    imagePath,
    description: data.description,
    activityDate: new Date(`${data.activityDate}T00:00:00.000Z`),
  };

  try {
    if (photoId) {
      await prisma.classGalleryPhoto.update({
        where: { id: photoId },
        data: values,
        select: { id: true },
      });
    } else {
      await prisma.classGalleryPhoto.create({
        data: values,
        select: { id: true },
      });
    }
  } catch (error) {
    // The database write failed, so the freshly uploaded blob would be orphaned.
    if (hasNewFile) {
      await deleteBlobsBestEffort([imagePath]);
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { formError: NOT_FOUND_ERROR };
    }

    console.error("Failed to save gallery photo.", error);

    return { formError: GENERIC_ERROR };
  }

  if (existing && existing.imagePath !== imagePath) {
    await deleteBlobsBestEffort([existing.imagePath]);
  }

  revalidateGalleryPaths();
  redirect(withAdminNotice(returnTo, photoId ? "gallery-updated" : "gallery-created"));
}

export async function deleteGalleryPhotoAction(formData: FormData): Promise<void> {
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

  const photoId = parseAdminId(getFormString(formData, "photoId"));

  if (!photoId) {
    redirect(withAdminNotice(returnTo, "gallery-not-found"));
  }

  let notice = "gallery-deleted";
  let imagePath: string | null = null;

  try {
    const photo = await prisma.classGalleryPhoto.findUnique({
      where: { id: photoId },
      select: { imagePath: true },
    });

    if (!photo) {
      notice = "gallery-not-found";
    } else {
      imagePath = photo.imagePath;
      await prisma.classGalleryPhoto.delete({ where: { id: photoId } });
    }
  } catch (error) {
    console.error("Failed to delete gallery photo.", error);
    notice = "error";
  }

  if (notice === "gallery-deleted") {
    await deleteBlobsBestEffort([imagePath]);
  }

  revalidateGalleryPaths();
  redirect(withAdminNotice(returnTo, notice));
}
