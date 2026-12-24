/**
 * Menghapus catatan bebas (nama pemesan, meja, dll.) pada order lama.
 * Item, harga snapshot, dan total tidak diubah.
 *
 *   npx tsx scripts/anonymize-order-notes.ts 365           # simulasi
 *   npx tsx scripts/anonymize-order-notes.ts 365 --apply   # jalankan (tidak bisa dibatalkan)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const days = Number(process.argv[2]);
  if (!Number.isInteger(days) || days < 1) {
    throw new Error("Isi umur data dalam hari, contoh: 365");
  }
  const before = new Date(Date.now() - days * 86_400_000);
  const orderWhere = { createdAt: { lt: before }, note: { not: null } };
  const itemWhere = { order: { createdAt: { lt: before } }, note: { not: null } };

  if (!process.argv.includes("--apply")) {
    console.log({
      mode: "simulasi",
      orders: await prisma.order.count({ where: orderWhere }),
      items: await prisma.orderItem.count({ where: itemWhere }),
    });
    return;
  }

  const [orders, items] = await prisma.$transaction([
    prisma.order.updateMany({ where: orderWhere, data: { note: null } }),
    prisma.orderItem.updateMany({ where: itemWhere, data: { note: null } }),
  ]);
  console.log({ mode: "diterapkan", orders: orders.count, items: items.count });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
