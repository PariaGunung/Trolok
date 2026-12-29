import { z } from "zod";

const PLACEHOLDER_SECRETS = new Set([
  "replace-with-at-least-32-random-characters",
  "changeme",
  "secret",
]);

const serverEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL wajib diisi")
    .refine(
      (val) =>
        val.startsWith("postgres://") || val.startsWith("postgresql://"),
      "DATABASE_URL harus menggunakan skema postgres:// atau postgresql://"
    ),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET minimal 32 karakter acak")
    .refine(
      (val) => !PLACEHOLDER_SECRETS.has(val.trim().toLowerCase()),
      "SESSION_SECRET tidak boleh memakai nilai placeholder dari .env.example"
    ),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedServerEnv) {
    return cachedServerEnv;
  }

  const parsed = serverEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
    SESSION_SECRET: process.env.SESSION_SECRET,
    NODE_ENV: process.env.NODE_ENV,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Konfigurasi server environment tidak valid: ${details}`);
  }

  cachedServerEnv = parsed.data;
  return cachedServerEnv;
}

export function getPublicRestaurantName(): string {
  const value = process.env.NEXT_PUBLIC_RESTAURANT_NAME?.trim();
  return value && value.length > 0 ? value : "Trolok Kitchen";
}

export function getPublicWhatsappNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  return raw.replace(/\D/g, "");
}
