import { z } from "zod";

export const orderItemInputSchema = z
  .object({
    menuItemId: z.string().uuid("ID menu tidak valid"),
    qty: z
      .number()
      .int("Jumlah harus bilangan bulat")
      .min(1, "Jumlah minimal 1")
      .max(99, "Jumlah maksimal 99 per baris"),
    note: z
      .string()
      .trim()
      .max(255, "Catatan item maksimal 255 karakter")
      .optional(),
  })
  .strict();

/**
 * Intentionally uses .strict() so any client-supplied price/total fields
 * (price, unitPrice, totalAmount, lineTotal, cashierId) are rejected.
 */
export const createOrderSchema = z
  .object({
    idempotencyKey: z.string().uuid("idempotencyKey harus UUID v4 yang valid"),
    status: z.enum(["RECORDED", "PAID"]).default("PAID"),
    note: z
      .string()
      .trim()
      .max(255, "Catatan order maksimal 255 karakter")
      .optional(),
    items: z
      .array(orderItemInputSchema)
      .min(1, "Pesanan wajib memiliki minimal 1 item")
      .max(50, "Maksimal 50 baris item per transaksi"),
  })
  .strict();

export const dateQuerySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
    );
  }, "Tanggal tidak valid");

export const adminOrdersQuerySchema = z.object({
  date: dateQuerySchema.optional(),
  cashierId: z.string().uuid().optional(),
  status: z.enum(["RECORDED", "PAID"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type AdminOrdersQuery = z.infer<typeof adminOrdersQuerySchema>;
