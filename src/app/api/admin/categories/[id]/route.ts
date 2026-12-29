import { revalidatePath } from "next/cache";
import {
  assertSameOrigin,
  handleApiError,
  okResponse,
  parseJsonBody,
} from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  updateCategorySchema,
  uuidParamSchema,
} from "@/modules/menu/schema";
import { updateCategory } from "@/modules/menu/service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(["admin"]);
    enforceRateLimit(`admin-write:${user.id}`, {
      windowMs: 60 * 1000,
      maxRequests: 60,
    });

    const { id } = await context.params;
    const validId = uuidParamSchema.parse(id);
    const body = await parseJsonBody(request);
    const parsed = updateCategorySchema.parse(body);

    const category = await updateCategory(validId, parsed);
    revalidatePath("/");
    revalidatePath("/cashier");
    revalidatePath("/admin/menu");
    return okResponse({ category });
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
