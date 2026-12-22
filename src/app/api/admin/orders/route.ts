import { handleApiError, okResponse } from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { adminOrdersQuerySchema } from "@/modules/orders/schema";
import { getAdminOrders } from "@/modules/orders/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireRole(["admin"]);

    const { searchParams } = new URL(request.url);
    const parsed = adminOrdersQuerySchema.parse({
      date: searchParams.get("date") ?? undefined,
      cashierId: searchParams.get("cashierId") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await getAdminOrders(parsed);
    return okResponse(result);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
