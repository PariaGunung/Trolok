import { requireAdminPage } from "@/lib/require-admin-page";
import { getTodayDateKeyWib } from "@/lib/format";
import { getAdminOrders, getStaffUsers } from "@/modules/orders/service";
import { getDailyReport } from "@/modules/reports/service";
import { AdminOrdersMonitor } from "@/modules/orders/components/AdminOrdersMonitor";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const todayWib = getTodayDateKeyWib();

  const [ordersData, dailyReport, staffOptions] = await Promise.all([
    getAdminOrders({ date: todayWib, page: 1, limit: 20 }),
    getDailyReport(todayWib),
    getStaffUsers(),
  ]);

  return (
    <AdminOrdersMonitor
      initialDateWib={todayWib}
      initialOrdersData={ordersData}
      initialDailyReport={dailyReport}
      staffOptions={staffOptions}
    />
  );
}
