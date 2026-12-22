import { z } from "zod";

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
    name: z
      .string()
      .trim()
      .min(2, "Nama kategori minimal 2 karakter")
      .max(60, "Nama kategori maksimal 60 karakter"),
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
    name: z
      .string()
      .trim()
      .min(2, "Nama kategori minimal 2 karakter")
      .max(60, "Nama kategori maksimal 60 karakter")
      .optional(),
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
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "URL gambar harus diawali /, http://, atau https://"
  )
  .nullable();

export const createMenuItemSchema = z
  .object({
    categoryId: z.string().uuid("Kategori tidak valid"),
    name: z
      .string()
      .trim()
      .min(2, "Nama menu minimal 2 karakter")
      .max(120, "Nama menu maksimal 120 karakter"),
    description: z
      .string()
      .trim()
      .max(300, "Deskripsi maksimal 300 karakter")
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
    name: z
      .string()
      .trim()
      .min(2, "Nama menu minimal 2 karakter")
      .max(120, "Nama menu maksimal 120 karakter")
      .optional(),
    description: z
      .string()
      .trim()
      .max(300, "Deskripsi maksimal 300 karakter")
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
