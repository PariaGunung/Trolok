import { handleApiError, okResponse } from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { dateQuerySchema } from "@/modules/orders/schema";
import { getDailyReport } from "@/modules/reports/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(request.url);
    const rawDate = searchParams.get("date");
    const date = rawDate ? dateQuerySchema.parse(rawDate) : undefined;

    const report = await getDailyReport(date);
    return okResponse(report);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
