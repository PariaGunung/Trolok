import { handleApiError, okResponse } from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { uuidParamSchema } from "@/modules/menu/schema";
import { getOrderById } from "@/modules/orders/service";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requireRole(["admin"]);
    const { id } = await context.params;
    const validId = uuidParamSchema.parse(id);

    const order = await getOrderById(validId);
    return okResponse({ order });
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
