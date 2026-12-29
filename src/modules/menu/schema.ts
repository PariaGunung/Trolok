import { z } from "zod";
import { hasUnsafeControlChars } from "@/lib/api-response";

const safeText = (min: number, max: number, minMsg: string, maxMsg: string) =>
  z
    .string()
    .trim()
    .min(min, minMsg)
    .max(max, maxMsg)
    .refine(
      (val) => !hasUnsafeControlChars(val),
      "Teks tidak boleh mengandung karakter kontrol tersembunyi"
    );

export const uuidParamSchema = z.string().uuid("ID tidak valid");

export const categoryQuerySchema = z.object({
  category: z.string().trim().max(60).optional(),
  q: z.string().trim().max(100).optional(),
});

export const adminMenuQuerySchema = z.object({
  categoryId: z.string().uuid().optional(),
  availability: z.enum(["all", "available", "unavailable"]).optional(),
});

export const createCategorySchema = z
  .object({
    name: safeText(
      2,
      60,
      "Nama kategori minimal 2 karakter",
      "Nama kategori maksimal 60 karakter"
    ),
    sortOrder: z
      .number()
      .int("Urutan harus bilangan bulat")
      .min(0)
      .max(9999)
      .optional(),
  })
  .strict();

export const updateCategorySchema = z
  .object({
    name: safeText(
      2,
      60,
      "Nama kategori minimal 2 karakter",
      "Nama kategori maksimal 60 karakter"
    ).optional(),
    sortOrder: z
      .number()
      .int("Urutan harus bilangan bulat")
      .min(0)
      .max(9999)
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.name !== undefined || data.sortOrder !== undefined,
    "Minimal satu field harus diubah"
  );

const imageUrlSchema = z
  .string()
  .trim()
  .max(500, "URL gambar terlalu panjang")
  .refine(
    (val) =>
      (val.startsWith("/") && !val.startsWith("//")) ||
      val.startsWith("https://"),
    "URL gambar harus berupa path lokal (/images/...) atau URL https://"
  )
  .nullable();

export const createMenuItemSchema = z
  .object({
    categoryId: z.string().uuid("Kategori tidak valid"),
    name: safeText(
      2,
      120,
      "Nama menu minimal 2 karakter",
      "Nama menu maksimal 120 karakter"
    ),
    description: safeText(
      0,
      300,
      "",
      "Deskripsi maksimal 300 karakter"
    )
      .nullable()
      .optional(),
    price: z
      .number()
      .int("Harga harus bilangan bulat (Rupiah)")
      .min(0, "Harga tidak boleh negatif")
      .max(100_000_000, "Harga melebihi batas maksimum"),
    isAvailable: z.boolean().optional(),
    imageUrl: imageUrlSchema.optional(),
  })
  .strict();

export const updateMenuItemSchema = z
  .object({
    categoryId: z.string().uuid("Kategori tidak valid").optional(),
    name: safeText(
      2,
      120,
      "Nama menu minimal 2 karakter",
      "Nama menu maksimal 120 karakter"
    ).optional(),
    description: safeText(
      0,
      300,
      "",
      "Deskripsi maksimal 300 karakter"
    )
      .nullable()
      .optional(),
    price: z
      .number()
      .int("Harga harus bilangan bulat (Rupiah)")
      .min(0, "Harga tidak boleh negatif")
      .max(100_000_000, "Harga melebihi batas maksimum")
      .optional(),
    isAvailable: z.boolean().optional(),
    imageUrl: imageUrlSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.categoryId !== undefined ||
      data.name !== undefined ||
      data.description !== undefined ||
      data.price !== undefined ||
      data.isAvailable !== undefined ||
      data.imageUrl !== undefined,
    "Minimal satu field harus diubah"
  );

export const toggleAvailabilitySchema = z
  .object({
    isAvailable: z.boolean(),
  })
  .strict();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
