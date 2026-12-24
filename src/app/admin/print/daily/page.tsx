import { requireAdminPage } from "@/lib/require-admin-page";
import { getPublicRestaurantName } from "@/lib/env";
import { getTodayDateKeyWib } from "@/lib/format";
import { dateQuerySchema } from "@/modules/orders/schema";
import { getDailyReport } from "@/modules/reports/service";
import { DailyReportPrintView } from "@/modules/reports/components/DailyReportPrintView";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function AdminPrintDailyPage({ searchParams }: PageProps) {
  await requireAdminPage();
  const { date } = await searchParams;
  const parsed = date ? dateQuerySchema.safeParse(date) : null;
  const effectiveDate =
    parsed && parsed.success ? parsed.data : getTodayDateKeyWib();

  const report = await getDailyReport(effectiveDate);

  return (
    <DailyReportPrintView
      restaurantName={getPublicRestaurantName()}
      report={report}
    />
  );
}
