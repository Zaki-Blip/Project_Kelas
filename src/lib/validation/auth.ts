import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Email atau username wajib diisi.")
    .max(254, "Email atau username terlalu panjang.")
    .toLowerCase(),
  password: z
    .string()
    .min(1, "Password wajib diisi.")
    .max(128, "Password maksimal 128 karakter."),
  next: z.string().max(2048).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
