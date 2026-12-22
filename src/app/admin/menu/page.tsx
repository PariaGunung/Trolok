import { getAdminMenuItems, getCategories } from "@/modules/menu/service";
import { AdminMenuManager } from "@/modules/menu/components/AdminMenuManager";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const [categories, items] = await Promise.all([
    getCategories(),
    getAdminMenuItems(),
  ]);

  return (
    <AdminMenuManager initialCategories={categories} initialItems={items} />
  );
}
