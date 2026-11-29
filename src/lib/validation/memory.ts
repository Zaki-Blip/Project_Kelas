import { z } from "zod";

import {
  MEMORY_CAPTION_MAX,
  MEMORY_MAX_DIMENSION,
  MEMORY_MAX_DURATION_SECONDS,
  MEMORY_MIN_DURATION_SECONDS,
  MEMORY_SORT_MAX,
  MEMORY_TITLE_MAX,
  MEMORY_TITLE_MIN,
} from "@/lib/memory/constants";
import type { AdminMemoryTypeFilter } from "@/lib/memory/types";
import { isAllowedMemoryMediaUrl } from "@/lib/security/media";

const optionalIdSchema = z.string().trim().max(30).optional().or(z.literal(""));
const optionalDimensionSchema = z
  .union([z.coerce.number().int().min(1).max(MEMORY_MAX_DIMENSION), z.literal("")])
  .optional()
  .transform((value) => (value === "" || value === undefined ? null : value));

const dateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Tanggal tidak valid.");

const booleanSchema = z
  .union([z.boolean(), z.string()])
  .optional()
  .transform((value) => value === true || value === "on" || value === "true" || value === "1");

export const memoryFormSchema = z
  .object({
    memoryId: optionalIdSchema,
    type: z.enum(["IMAGE", "VIDEO"]),
    title: z
      .string()
      .trim()
      .min(MEMORY_TITLE_MIN, `Judul minimal ${MEMORY_TITLE_MIN} karakter.`)
      .max(MEMORY_TITLE_MAX, `Judul maksimal ${MEMORY_TITLE_MAX} karakter.`),
    caption: z
      .string()
      .trim()
      .max(MEMORY_CAPTION_MAX, `Keterangan maksimal ${MEMORY_CAPTION_MAX} karakter.`),
    takenAt: dateSchema,
    mediaUrl: z.string().trim().max(2048, "URL media terlalu panjang."),
    posterUrl: z.string().trim().max(2048, "URL poster terlalu panjang."),
    width: optionalDimensionSchema,
    height: optionalDimensionSchema,
    durationSeconds: z
      .union([z.coerce.number().int().min(0).max(MEMORY_MAX_DURATION_SECONDS), z.literal("")])
      .optional()
      .transform((value) => (value === "" || value === undefined ? null : value)),
    mimeType: z.string().trim().max(100).optional().default(""),
    isPublished: booleanSchema,
    sortOrder: z.coerce.number().int().min(0).max(MEMORY_SORT_MAX).default(0),
  })
  .superRefine((value, context) => {
    if (value.type === "VIDEO") {
      if (!isAllowedMemoryMediaUrl(value.mediaUrl, "video")) {
        context.addIssue({
          code: "custom",
          path: ["mediaUrl"],
          message: "Video belum diunggah dengan benar.",
        });
      }

      if (
        value.posterUrl.length > 0 &&
        !isAllowedMemoryMediaUrl(value.posterUrl, "poster")
      ) {
        context.addIssue({
          code: "custom",
          path: ["posterUrl"],
          message: "Poster video tidak valid. Buat ulang posternya.",
        });
      }

      if (
        value.durationSeconds === null ||
        value.durationSeconds < MEMORY_MIN_DURATION_SECONDS
      ) {
        context.addIssue({
          code: "custom",
          path: ["durationSeconds"],
          message: "Durasi video tidak terbaca. Pilih video lain.",
        });
      }
    } else {
      if (
        value.mediaUrl.length > 0 &&
        !isAllowedMemoryMediaUrl(value.mediaUrl, "image")
      ) {
        context.addIssue({
          code: "custom",
          path: ["mediaUrl"],
          message: "Foto tidak valid. Unggah ulang fotonya.",
        });
      }

      if (value.posterUrl.length > 0) {
        context.addIssue({
          code: "custom",
          path: ["posterUrl"],
          message: "Poster hanya dipakai untuk video.",
        });
      }
    }
  });

export type MemoryFormValues = z.infer<typeof memoryFormSchema>;

export const memoryPageSchema = z.coerce.number().int().min(1).max(10_000);

export function parseMemoryPage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;

  if (!raw) {
    return 1;
  }

  const parsed = memoryPageSchema.safeParse(raw);

  return parsed.success ? parsed.data : 1;
}

export function parseMemoryTypeFilter(
  value: string | string[] | undefined,
): AdminMemoryTypeFilter {
  const raw = Array.isArray(value) ? value[0] : value;

  if (raw === "foto") {
    return "IMAGE";
  }

  if (raw === "video") {
    return "VIDEO";
  }

  return "all";
}

export function memoryTypeFilterToQuery(filter: AdminMemoryTypeFilter): string {
  if (filter === "IMAGE") {
    return "foto";
  }

  if (filter === "VIDEO") {
    return "video";
  }

  return "semua";
}
