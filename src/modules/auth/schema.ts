import { z } from "zod";

export const loginSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username minimal 3 karakter")
      .max(50, "Username maksimal 50 karakter")
      .transform((v) => v.toLowerCase()),
    password: z
      .string()
      .min(1, "Password wajib diisi")
      .max(128, "Password maksimal 128 karakter"),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
