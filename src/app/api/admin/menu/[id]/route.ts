import { revalidatePath } from "next/cache";
import {
  assertSameOrigin,
  handleApiError,
  okResponse,
  parseJsonBody,
} from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import {
  updateMenuItemSchema,
  uuidParamSchema,
} from "@/modules/menu/schema";
import { updateMenuItem } from "@/modules/menu/service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    assertSameOrigin(request);
    await requireRole(["admin"]);
    const { id } = await context.params;
    const validId = uuidParamSchema.parse(id);
    const body = await parseJsonBody(request);
    const parsed = updateMenuItemSchema.parse(body);

    const item = await updateMenuItem(validId, parsed);
    revalidatePath("/");
    revalidatePath("/cashier");
    revalidatePath("/admin/menu");
    return okResponse({ item });
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
