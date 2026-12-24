import { requireAdminPage } from "@/lib/require-admin-page";
import { notFound } from "next/navigation";
import { getPublicRestaurantName } from "@/lib/env";
import { uuidParamSchema } from "@/modules/menu/schema";
import { getOrderById } from "@/modules/orders/service";
import { ReceiptPrintView } from "@/modules/reports/components/ReceiptPrintView";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminPrintOrderPage({ params }: PageProps) {
  await requireAdminPage();
  const { id } = await params;
  const parsed = uuidParamSchema.safeParse(id);
  if (!parsed.success) {
    notFound();
  }

  let order;
  try {
    order = await getOrderById(parsed.data);
  } catch {
    notFound();
  }

  return (
    <ReceiptPrintView
      restaurantName={getPublicRestaurantName()}
      order={order}
    />
  );
}
