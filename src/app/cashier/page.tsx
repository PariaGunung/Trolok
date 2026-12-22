import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/modules/auth/service";
import { getMenuCatalog } from "@/modules/menu/service";
import { getCashierOrdersForDate } from "@/modules/orders/service";
import { CashierPosWorkspace } from "@/modules/orders/components/CashierPosWorkspace";

export const dynamic = "force-dynamic";

export default async function CashierPage() {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }

  const [catalog, history] = await Promise.all([
    getMenuCatalog(),
    getCashierOrdersForDate(user.id),
  ]);

  return (
    <CashierPosWorkspace
      initialCategories={catalog.categories}
      initialMenuItems={catalog.items}
      initialOrders={history.orders}
      shiftDateWib={history.date}
      cashierName={user.name}
    />
  );
}
