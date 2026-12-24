import { Prisma, type OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AppError } from "@/lib/api-response";
import {
  compactDateKey,
  getTodayDateKeyWib,
  getWibDayRange,
} from "@/lib/format";
import {
  calculateOrderPricing,
  type LockedMenuItemRow,
} from "./pricing";
import type { AdminOrdersQuery, CreateOrderInput } from "./schema";

export interface OrderItemDTO {
  id: string;
  menuItemId: string;
  itemNameSnapshot: string;
  unitPriceSnapshot: number;
  qty: number;
  lineTotal: number;
  note: string | null;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  cashierId: string;
  cashierName: string;
  status: OrderStatus;
  totalAmount: number;
  note: string | null;
  createdAt: string;
  items: OrderItemDTO[];
}

export interface PaginatedOrdersDTO {
  items: OrderDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CashierOptionDTO {
  id: string;
  name: string;
  username: string;
  role: "cashier" | "admin";
}

const orderSelect = {
  id: true,
  orderNumber: true,
  cashierId: true,
  status: true,
  totalAmount: true,
  note: true,
  createdAt: true,
  cashier: {
    select: {
      name: true,
    },
  },
  items: {
    select: {
      id: true,
      menuItemId: true,
      itemNameSnapshot: true,
      unitPriceSnapshot: true,
      qty: true,
      lineTotal: true,
      note: true,
    },
    orderBy: { id: "asc" },
  },
} satisfies Prisma.OrderSelect;

type OrderRow = Prisma.OrderGetPayload<{ select: typeof orderSelect }>;

function toOrderDTO(row: OrderRow): OrderDTO {
  return {
    id: row.id,
    orderNumber: row.orderNumber,
    cashierId: row.cashierId,
    cashierName: row.cashier.name,
    status: row.status,
    totalAmount: row.totalAmount,
    note: row.note,
    createdAt: row.createdAt.toISOString(),
    items: row.items,
  };
}

async function findOrderByIdempotencyKey(
  idempotencyKey: string
): Promise<OrderDTO | null> {
  const row = await prisma.order.findUnique({
    where: { idempotencyKey },
    select: orderSelect,
  });
  return row ? toOrderDTO(row) : null;
}

/**
 * Generates TRL-YYYYMMDD-NNNN using a transaction-scoped PostgreSQL advisory lock
 * keyed to the current Asia/Jakarta (WIB) date so concurrent saves never collide.
 */
async function generateNextOrderNumber(
  tx: Prisma.TransactionClient,
  dateKeyWib: string
): Promise<string> {
  const compact = compactDateKey(dateKeyWib);
  const lockKey = `trolok_order_seq_${compact}`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

  const prefix = `TRL-${compact}-`;
  const lastOrder = await tx.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { orderNumber: "desc" },
    select: { orderNumber: true },
  });

  let nextSeq = 1;
  if (lastOrder) {
    const suffix = lastOrder.orderNumber.slice(prefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, "0")}`;
}

export async function createOrder(
  cashierId: string,
  input: CreateOrderInput
): Promise<{ order: OrderDTO; replayed: boolean }> {
  // Fast-path idempotency check before acquiring locks
  const existingBefore = await findOrderByIdempotencyKey(input.idempotencyKey);
  if (existingBefore) {
    if (existingBefore.cashierId !== cashierId) {
      throw new AppError(
        409,
        "IDEMPOTENCY_KEY_CONFLICT",
        "Kunci idempotensi sudah digunakan oleh akun lain."
      );
    }
    return { order: existingBefore, replayed: true };
  }

  const uniqueMenuIds = Array.from(
    new Set(input.items.map((item) => item.menuItemId))
  );

  try {
    const created = await prisma.$transaction(async (tx) => {
      // Lock requested menu rows with FOR SHARE to prevent mid-transaction price/availability races
      const lockedMenus = await tx.$queryRaw<LockedMenuItemRow[]>`
        SELECT id, name, price, is_available
        FROM menu_items
        WHERE id = ANY(${uniqueMenuIds}::uuid[])
        FOR SHARE
      `;

      const menuMap = new Map<string, LockedMenuItemRow>(
        lockedMenus.map((m) => [m.id, m])
      );

      const missingIds = uniqueMenuIds.filter((id) => !menuMap.has(id));
      if (missingIds.length > 0) {
        throw new AppError(
          404,
          "MENU_NOT_FOUND",
          "Sebagian menu yang dipilih tidak ditemukan.",
          { missingIds }
        );
      }

      const unavailableItems = uniqueMenuIds
        .map((id) => menuMap.get(id))
        .filter((m): m is LockedMenuItemRow => m !== undefined && !m.is_available)
        .map((m) => ({ id: m.id, name: m.name }));

      if (unavailableItems.length > 0) {
        const names = unavailableItems.map((m) => m.name).join(", ");
        throw new AppError(
          409,
          "MENU_UNAVAILABLE",
          `Menu berikut sedang Habis: ${names}. Hapus dari pesanan lalu simpan ulang.`,
          { unavailableItems }
        );
      }

      const pricing = calculateOrderPricing(input.items, menuMap);
      // Kolom total bertipe INTEGER 32-bit
      if (pricing.totalAmount > 2_147_483_647) {
        throw new AppError(
          400,
          "TOTAL_TOO_LARGE",
          "Total order melebihi batas maksimum."
        );
      }
      const todayKeyWib = getTodayDateKeyWib();
      const orderNumber = await generateNextOrderNumber(tx, todayKeyWib);
      const cleanNote = input.note?.trim();

      return tx.order.create({
        data: {
          orderNumber,
          idempotencyKey: input.idempotencyKey,
          cashierId,
          status: input.status,
          totalAmount: pricing.totalAmount,
          note: cleanNote && cleanNote.length > 0 ? cleanNote : null,
          items: {
            create: pricing.items.map((line) => ({
              menuItemId: line.menuItemId,
              itemNameSnapshot: line.itemNameSnapshot,
              unitPriceSnapshot: line.unitPriceSnapshot,
              qty: line.qty,
              lineTotal: line.lineTotal,
              note: line.note,
            })),
          },
        },
        select: orderSelect,
      });
    });

    return { order: toOrderDTO(created), replayed: false };
  } catch (error: unknown) {
    // Handle concurrent duplicate submit hitting UNIQUE(idempotency_key)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existingAfter = await findOrderByIdempotencyKey(
        input.idempotencyKey
      );
      if (existingAfter) {
        if (existingAfter.cashierId !== cashierId) {
          throw new AppError(
            409,
            "IDEMPOTENCY_KEY_CONFLICT",
            "Kunci idempotensi sudah digunakan oleh akun lain."
          );
        }
        return { order: existingAfter, replayed: true };
      }
    }
    throw error;
  }
}

export async function getCashierOrdersForDate(
  cashierId: string,
  dateKey?: string
): Promise<{ date: string; orders: OrderDTO[] }> {
  const effectiveDate = dateKey ?? getTodayDateKeyWib();
  const { startUtc, endUtc } = getWibDayRange(effectiveDate);

  const rows = await prisma.order.findMany({
    where: {
      cashierId,
      createdAt: {
        gte: startUtc,
        lt: endUtc,
      },
    },
    select: orderSelect,
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    date: effectiveDate,
    orders: rows.map(toOrderDTO),
  };
}

export async function getAdminOrders(
  query: AdminOrdersQuery
): Promise<PaginatedOrdersDTO> {
  const where: Prisma.OrderWhereInput = {};
  if (query.date) {
    const { startUtc, endUtc } = getWibDayRange(query.date);
    where.createdAt = {
      gte: startUtc,
      lt: endUtc,
    };
  }
  if (query.cashierId) {
    where.cashierId = query.cashierId;
  }
  if (query.status) {
    where.status = query.status;
  }

  const skip = (query.page - 1) * query.limit;
  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      select: orderSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: query.limit,
    }),
  ]);

  return {
    items: rows.map(toOrderDTO),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

export async function getOrderById(id: string): Promise<OrderDTO> {
  const row = await prisma.order.findUnique({
    where: { id },
    select: orderSelect,
  });
  if (!row) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order tidak ditemukan.");
  }
  return toOrderDTO(row);
}

export async function getStaffUsers(): Promise<CashierOptionDTO[]> {
  return prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
    },
  });
}
