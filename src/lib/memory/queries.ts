import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import { MemoryType, type Prisma } from "@/generated/prisma/client";
import { MEMORIES_TAG } from "@/lib/cache/tags";
import { prisma } from "@/lib/db";
import {
  MEMORY_ADMIN_PAGE_SIZE,
  MEMORY_DEFAULT_IMAGE_HEIGHT,
  MEMORY_DEFAULT_IMAGE_WIDTH,
  MEMORY_PHOTO_LIMIT,
  MEMORY_VIDEO_PAGE_SIZE,
} from "@/lib/memory/constants";
import type {
  AdminMemoryData,
  AdminMemoryTypeFilter,
  MemoryImageData,
  MemoryVideoData,
  MemoryVideoPage,
} from "@/lib/memory/types";

const imageSelect = {
  id: true,
  title: true,
  caption: true,
  takenAt: true,
  mediaUrl: true,
  width: true,
  height: true,
  createdAt: true,
} satisfies Prisma.ClassMemorySelect;

const videoSelect = {
  ...imageSelect,
  posterUrl: true,
  durationSeconds: true,
  mimeType: true,
} satisfies Prisma.ClassMemorySelect;

const adminSelect = {
  id: true,
  type: true,
  title: true,
  caption: true,
  takenAt: true,
  mediaUrl: true,
  posterUrl: true,
  width: true,
  height: true,
  durationSeconds: true,
  mimeType: true,
  sizeBytes: true,
  isPublished: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ClassMemorySelect;

const memoryOrderBy = [
  { takenAt: "desc" },
  { sortOrder: "asc" },
  { createdAt: "desc" },
  { id: "desc" },
] satisfies Prisma.ClassMemoryOrderByWithRelationInput[];

function toDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function toMemoryImage(
  memory: Prisma.ClassMemoryGetPayload<{ select: typeof imageSelect }>,
): MemoryImageData {
  return {
    id: memory.id,
    title: memory.title,
    caption: memory.caption,
    takenAt: toDateOnly(memory.takenAt),
    mediaUrl: memory.mediaUrl,
    width: memory.width ?? MEMORY_DEFAULT_IMAGE_WIDTH,
    height: memory.height ?? MEMORY_DEFAULT_IMAGE_HEIGHT,
    createdAt: memory.createdAt.toISOString(),
  };
}

function toMemoryVideo(
  memory: Prisma.ClassMemoryGetPayload<{ select: typeof videoSelect }>,
): MemoryVideoData {
  return {
    ...toMemoryImage(memory),
    posterUrl: memory.posterUrl ?? memory.mediaUrl,
    durationSeconds: memory.durationSeconds ?? 0,
    mimeType: memory.mimeType,
  };
}

function toAdminMemory(
  memory: Prisma.ClassMemoryGetPayload<{ select: typeof adminSelect }>,
): AdminMemoryData {
  return {
    ...memory,
    type: memory.type,
    takenAt: toDateOnly(memory.takenAt),
    createdAt: memory.createdAt.toISOString(),
    updatedAt: memory.updatedAt.toISOString(),
  };
}

const getMemoryPhotosCached = unstable_cache(
  async (limit: number): Promise<MemoryImageData[]> => {
    const rows = await prisma.classMemory.findMany({
      where: { isPublished: true, type: MemoryType.IMAGE },
      orderBy: memoryOrderBy,
      take: limit,
      select: imageSelect,
    });

    return rows.map(toMemoryImage);
  },
  ["memory-photos"],
  { tags: [MEMORIES_TAG], revalidate: 600 },
);

export const getMemoryPhotos = cache(
  (limit = MEMORY_PHOTO_LIMIT): Promise<MemoryImageData[]> =>
    getMemoryPhotosCached(limit),
);

const getMemoryVideoPageCached = unstable_cache(
  async (page: number): Promise<MemoryVideoPage> => {
    const where = {
      isPublished: true,
      type: MemoryType.VIDEO,
      posterUrl: { not: null },
    } satisfies Prisma.ClassMemoryWhereInput;

    const [items, total] = await Promise.all([
      prisma.classMemory.findMany({
        where,
        orderBy: memoryOrderBy,
        skip: (page - 1) * MEMORY_VIDEO_PAGE_SIZE,
        take: MEMORY_VIDEO_PAGE_SIZE,
        select: videoSelect,
      }),
      prisma.classMemory.count({ where }),
    ]);

    return { items: items.map(toMemoryVideo), total };
  },
  ["memory-video-page"],
  { tags: [MEMORIES_TAG], revalidate: 600 },
);

export const getMemoryVideoPage = cache(
  (page: number): Promise<MemoryVideoPage> => getMemoryVideoPageCached(page),
);

const getLatestMemoryVideosCached = unstable_cache(
  async (limit: number): Promise<MemoryVideoData[]> => {
    const rows = await prisma.classMemory.findMany({
      where: {
        isPublished: true,
        type: MemoryType.VIDEO,
        posterUrl: { not: null },
      },
      orderBy: memoryOrderBy,
      take: limit,
      select: videoSelect,
    });

    return rows.map(toMemoryVideo);
  },
  ["memory-latest-videos"],
  { tags: [MEMORIES_TAG], revalidate: 600 },
);

export const getLatestMemoryVideos = cache(
  (limit: number): Promise<MemoryVideoData[]> => getLatestMemoryVideosCached(limit),
);

export const getAdminMemories = cache(
  async (
    filter: AdminMemoryTypeFilter,
    page: number,
  ): Promise<{ items: AdminMemoryData[]; total: number }> => {
    const where: Prisma.ClassMemoryWhereInput =
      filter === "all" ? {} : { type: filter };

    const [items, total] = await Promise.all([
      prisma.classMemory.findMany({
        where,
        orderBy: memoryOrderBy,
        skip: (page - 1) * MEMORY_ADMIN_PAGE_SIZE,
        take: MEMORY_ADMIN_PAGE_SIZE,
        select: adminSelect,
      }),
      prisma.classMemory.count({ where }),
    ]);

    return { items: items.map(toAdminMemory), total };
  },
);

export const getAdminMemory = cache(
  async (id: string): Promise<AdminMemoryData | null> => {
    const memory = await prisma.classMemory.findUnique({
      where: { id },
      select: adminSelect,
    });

    return memory ? toAdminMemory(memory) : null;
  },
);
