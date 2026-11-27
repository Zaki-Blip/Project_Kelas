import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { GALLERY_TAG } from "@/lib/cache/tags";
import { prisma } from "@/lib/db";
import { GALLERY_PAGE_SIZE } from "@/lib/gallery/constants";
import type {
  AdminGalleryPhotoData,
  GalleryPhotoData,
  GalleryPhotoPage,
} from "@/lib/gallery/types";

const photoSelect = {
  id: true,
  imagePath: true,
  description: true,
  activityDate: true,
} satisfies Prisma.ClassGalleryPhotoSelect;

const adminPhotoSelect = {
  ...photoSelect,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ClassGalleryPhotoSelect;

const photoOrderBy = [
  { activityDate: "desc" },
  { createdAt: "desc" },
  { id: "desc" },
] satisfies Prisma.ClassGalleryPhotoOrderByWithRelationInput[];

function toDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function toGalleryPhoto(
  photo: Prisma.ClassGalleryPhotoGetPayload<{ select: typeof photoSelect }>,
): GalleryPhotoData {
  return { ...photo, activityDate: toDateOnly(photo.activityDate) };
}

function toAdminGalleryPhoto(
  photo: Prisma.ClassGalleryPhotoGetPayload<{ select: typeof adminPhotoSelect }>,
): AdminGalleryPhotoData {
  return {
    ...photo,
    activityDate: toDateOnly(photo.activityDate),
    createdAt: photo.createdAt.toISOString(),
    updatedAt: photo.updatedAt.toISOString(),
  };
}

const getGalleryPageCached = unstable_cache(
  async (page: number): Promise<GalleryPhotoPage> => {
    const [items, total] = await Promise.all([
      prisma.classGalleryPhoto.findMany({
        orderBy: photoOrderBy,
        skip: (page - 1) * GALLERY_PAGE_SIZE,
        take: GALLERY_PAGE_SIZE,
        select: photoSelect,
      }),
      prisma.classGalleryPhoto.count(),
    ]);

    return { items: items.map(toGalleryPhoto), total };
  },
  ["class-gallery-page"],
  { tags: [GALLERY_TAG], revalidate: 600 },
);

export const getGalleryPage = cache(
  (page: number): Promise<GalleryPhotoPage> => getGalleryPageCached(page),
);

export const getAdminGalleryPhotos = cache(
  async (): Promise<AdminGalleryPhotoData[]> => {
    const photos = await prisma.classGalleryPhoto.findMany({
      orderBy: photoOrderBy,
      select: adminPhotoSelect,
    });

    return photos.map(toAdminGalleryPhoto);
  },
);

export const getAdminGalleryPhoto = cache(
  async (id: string): Promise<AdminGalleryPhotoData | null> => {
    const photo = await prisma.classGalleryPhoto.findUnique({
      where: { id },
      select: adminPhotoSelect,
    });

    return photo ? toAdminGalleryPhoto(photo) : null;
  },
);
