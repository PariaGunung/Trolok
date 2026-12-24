import { PrismaClient, UserRole, OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminUsername = (process.env.SEED_ADMIN_USERNAME ?? "admin")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const cashierUsername = (process.env.SEED_CASHIER_USERNAME ?? "kasir1")
    .trim()
    .toLowerCase();
  const cashierPassword = process.env.SEED_CASHIER_PASSWORD;

  if (!adminPassword || !cashierPassword) {
    throw new Error(
      "SEED_ADMIN_PASSWORD dan SEED_CASHIER_PASSWORD wajib diisi di environment (.env)."
    );
  }

  for (const password of [adminPassword, cashierPassword]) {
    if (password.length < 12 || password.startsWith("change-")) {
      throw new Error(
        "Password seed minimal 12 karakter dan tidak boleh memakai contoh dari .env.example."
      );
    }
  }

  const [adminHash, cashierHash] = await Promise.all([
    bcrypt.hash(adminPassword, 12),
    bcrypt.hash(cashierPassword, 12),
  ]);

  await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      name: "Admin Trolok",
      role: UserRole.admin,
      isActive: true,
    },
    create: {
      name: "Admin Trolok",
      username: adminUsername,
      passwordHash: adminHash,
      role: UserRole.admin,
      isActive: true,
    },
  });

  const cashier = await prisma.user.upsert({
    where: { username: cashierUsername },
    update: {
      name: "Kasir Utama",
      role: UserRole.cashier,
      isActive: true,
    },
    create: {
      name: "Kasir Utama",
      username: cashierUsername,
      passwordHash: cashierHash,
      role: UserRole.cashier,
      isActive: true,
    },
  });

  const categorySeeds = [
    { name: "Makanan", slug: "makanan", sortOrder: 1 },
    { name: "Minuman", slug: "minuman", sortOrder: 2 },
    { name: "Camilan", slug: "camilan", sortOrder: 3 },
  ] as const;

  const categoryMap = new Map<string, string>();
  for (const cat of categorySeeds) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: { name: cat.name, slug: cat.slug, sortOrder: cat.sortOrder },
    });
    categoryMap.set(cat.slug, record.id);
  }

  const makananId = categoryMap.get("makanan");
  const minumanId = categoryMap.get("minuman");
  const camilanId = categoryMap.get("camilan");
  if (!makananId || !minumanId || !camilanId) {
    throw new Error("Gagal membuat kategori awal");
  }

  const menuSeeds = [
    {
      categoryId: makananId,
      name: "Nasi Goreng Kampung Trolok",
      description:
        "Nasi goreng bumbu rempah rumahan dengan suwiran ayam, telur ceplok, acar, dan kerupuk udang.",
      price: 28000,
      isAvailable: true,
      imageUrl: "/images/nasi-goreng-trolok.jpg",
    },
    {
      categoryId: makananId,
      name: "Ayam Bakar Madu",
      description:
        "Paha ayam panggang glaze madu karamel, disajikan dengan nasi hangat, sambal terasi, dan lalapan.",
      price: 35000,
      isAvailable: true,
      imageUrl: "/images/ayam-bakar-madu.jpg",
    },
    {
      categoryId: makananId,
      name: "Mie Goreng Tek-Tek",
      description:
        "Mie telur tumis api besar dengan ayam, sawi, kol, tomat, dan irisan cabai rawit segar.",
      price: 26000,
      isAvailable: true,
      imageUrl: "/images/mie-tek-tek.jpg",
    },
    {
      categoryId: minumanId,
      name: "Es Kopi Susu Gula Aren",
      description:
        "Espresso house blend, susu segar creamy, dan sirup gula aren murni di atas es batu.",
      price: 22000,
      isAvailable: true,
      imageUrl: "/images/es-kopi-susu.jpg",
    },
    {
      categoryId: minumanId,
      name: "Es Teh Leci",
      description:
        "Seduhan teh hitam wangi dipadukan buah leci utuh segar dan daun mint.",
      price: 18000,
      isAvailable: true,
      imageUrl: "/images/es-teh-leci.jpg",
    },
    {
      categoryId: minumanId,
      name: "Es Matcha Latte",
      description:
        "Bubuk matcha dengan susu dingin lembut dan manis seimbang.",
      price: 25000,
      isAvailable: false,
      imageUrl: null,
    },
    {
      categoryId: camilanId,
      name: "Pisang Goreng Keju Aren",
      description:
        "Pisang kepok goreng renyah bertabur keju cheddar parut dan drizzle gula aren.",
      price: 20000,
      isAvailable: true,
      imageUrl: "/images/pisang-goreng-keju.jpg",
    },
    {
      categoryId: camilanId,
      name: "Tahu Lada Garam",
      description:
        "Potongan tahu sutra goreng garing ditumis bawang putih krispi, cabai merah, dan daun bawang.",
      price: 19000,
      isAvailable: true,
      imageUrl: "/images/tahu-lada-garam.jpg",
    },
  ] as const;

  const existingMenus = await prisma.menuItem.findMany({
    select: { id: true, name: true, price: true },
  });
  const menuByName = new Map(existingMenus.map((m) => [m.name, m]));

  for (const item of menuSeeds) {
    if (!menuByName.has(item.name)) {
      const created = await prisma.menuItem.create({
        data: {
          categoryId: item.categoryId,
          name: item.name,
          description: item.description,
          price: item.price,
          isAvailable: item.isAvailable,
          imageUrl: item.imageUrl,
        },
        select: { id: true, name: true, price: true },
      });
      menuByName.set(created.name, created);
    }
  }

  // Seed 2 initial sample orders only when orders table is empty
  const existingOrders = await prisma.order.count();
  // Order contoh tidak boleh masuk ke data penjualan produksi
  if (existingOrders === 0 && process.env.NODE_ENV !== "production") {
    const nasiGoreng = menuByName.get("Nasi Goreng Kampung Trolok");
    const kopiSusu = menuByName.get("Es Kopi Susu Gula Aren");
    const ayamBakar = menuByName.get("Ayam Bakar Madu");
    const pisangKeju = menuByName.get("Pisang Goreng Keju Aren");

    if (nasiGoreng && kopiSusu && ayamBakar && pisangKeju) {
      const dateFormatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      const compactDate = dateFormatter.format(new Date()).replaceAll("-", "");

      await prisma.order.create({
        data: {
          orderNumber: `TRL-${compactDate}-0001`,
          idempotencyKey: randomUUID(),
          cashierId: cashier.id,
          status: OrderStatus.PAID,
          note: "Meja 03 - Dine In",
          totalAmount: nasiGoreng.price * 2 + kopiSusu.price * 2,
          items: {
            create: [
              {
                menuItemId: nasiGoreng.id,
                itemNameSnapshot: nasiGoreng.name,
                unitPriceSnapshot: nasiGoreng.price,
                qty: 2,
                lineTotal: nasiGoreng.price * 2,
                note: "1 sedang, 1 tidak pedas",
              },
              {
                menuItemId: kopiSusu.id,
                itemNameSnapshot: kopiSusu.name,
                unitPriceSnapshot: kopiSusu.price,
                qty: 2,
                lineTotal: kopiSusu.price * 2,
                note: "Less sugar",
              },
            ],
          },
        },
      });

      await prisma.order.create({
        data: {
          orderNumber: `TRL-${compactDate}-0002`,
          idempotencyKey: randomUUID(),
          cashierId: cashier.id,
          status: OrderStatus.PAID,
          note: "Takeaway - An. Raka",
          totalAmount: ayamBakar.price + pisangKeju.price,
          items: {
            create: [
              {
                menuItemId: ayamBakar.id,
                itemNameSnapshot: ayamBakar.name,
                unitPriceSnapshot: ayamBakar.price,
                qty: 1,
                lineTotal: ayamBakar.price,
                note: "Sambal dipisah",
              },
              {
                menuItemId: pisangKeju.id,
                itemNameSnapshot: pisangKeju.name,
                unitPriceSnapshot: pisangKeju.price,
                qty: 1,
                lineTotal: pisangKeju.price,
              },
            ],
          },
        },
      });
    }
  }

  console.log("Seed selesai:", {
    adminUsername,
    cashierUsername,
    categories: categorySeeds.length,
    menus: menuByName.size,
  });
}

main()
  .catch((error: unknown) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
