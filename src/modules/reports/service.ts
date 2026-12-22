import { prisma } from "@/lib/db";
import { getTodayDateKeyWib, getWibDayRange } from "@/lib/format";
import type { OrderDTO } from "@/modules/orders/service";

export interface DailyItemSummaryDTO {
  menuItemId: string;
  itemName: string;
  totalQty: number;
  totalRevenue: number;
}

export interface DailyReportDTO {
  date: string;
  totalOrders: number;
  totalRevenue: number;
  totalItemsSold: number;
  paidOrdersCount: number;
  recordedOrdersCount: number;
  itemSummaries: DailyItemSummaryDTO[];
  orders: OrderDTO[];
}

export async function getDailyReport(
  dateKey?: string
): Promise<DailyReportDTO> {
  const effectiveDate = dateKey ?? getTodayDateKeyWib();
  const { startUtc, endUtc } = getWibDayRange(effectiveDate);

  const rows = await prisma.order.findMany({
    where: {
      createdAt: {
        gte: startUtc,
        lt: endUtc,
      },
    },
    select: {
      id: true,
      orderNumber: true,
      cashierId: true,
      status: true,
      totalAmount: true,
      note: true,
      createdAt: true,
      cashier: { select: { name: true } },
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
    },
    orderBy: { createdAt: "asc" },
  });

  let totalRevenue = 0;
  let totalItemsSold = 0;
  let paidOrdersCount = 0;
  let recordedOrdersCount = 0;
  const itemSummaryMap = new Map<string, DailyItemSummaryDTO>();

  const orders: OrderDTO[] = rows.map((row) => {
    totalRevenue += row.totalAmount;
    if (row.status === "PAID") {
      paidOrdersCount += 1;
    } else {
      recordedOrdersCount += 1;
    }

    for (const item of row.items) {
      totalItemsSold += item.qty;
      // Group by menuItemId + snapshot name so historical renames stay distinct and accurate
      const key = `${item.menuItemId}::${item.itemNameSnapshot}`;
      const existing = itemSummaryMap.get(key);
      if (existing) {
        existing.totalQty += item.qty;
        existing.totalRevenue += item.lineTotal;
      } else {
        itemSummaryMap.set(key, {
          menuItemId: item.menuItemId,
          itemName: item.itemNameSnapshot,
          totalQty: item.qty,
          totalRevenue: item.lineTotal,
        });
      }
    }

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
  });

  const itemSummaries = Array.from(itemSummaryMap.values()).sort(
    (a, b) => b.totalRevenue - a.totalRevenue || a.itemName.localeCompare(b.itemName)
  );

  return {
    date: effectiveDate,
    totalOrders: orders.length,
    totalRevenue,
    totalItemsSold,
    paidOrdersCount,
    recordedOrdersCount,
    itemSummaries,
    orders,
  };
}
