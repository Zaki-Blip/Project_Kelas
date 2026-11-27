import { z } from "zod";

import { isAllowedImagePath } from "@/lib/security/images";

export const galleryPageSchema = z.coerce.number().int().min(1).max(10_000);

export const galleryPhotoFormSchema = z.object({
  photoId: z.string().trim().max(30).optional().or(z.literal("")),
  imagePath: z
    .string()
    .trim()
    .max(2048, "URL gambar terlalu panjang.")
    .refine((value) => value.length === 0 || isAllowedImagePath(value), {
      message: "Foto tidak valid. Unggah ulang foto.",
    }),
  description: z
    .string()
    .trim()
    .min(3, "Deskripsi minimal 3 karakter.")
    .max(280, "Deskripsi maksimal 280 karakter."),
  activityDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid.")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00.000Z`);

      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }, "Tanggal tidak valid."),
});

export type GalleryPhotoFormValues = z.infer<typeof galleryPhotoFormSchema>;

/** Returns a safe page number for the public gallery URL. */
export function parseGalleryPage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;

  if (!raw) {
    return 1;
  }

  const parsed = galleryPageSchema.safeParse(raw);

  return parsed.success ? parsed.data : 1;
}
