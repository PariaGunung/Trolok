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
  adminMenuQuerySchema,
  createMenuItemSchema,
} from "@/modules/menu/schema";
import {
  createMenuItem,
  getAdminMenuItems,
  getCategories,
} from "@/modules/menu/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireRole(["admin"]);
    const { searchParams } = new URL(request.url);
    const parsed = adminMenuQuerySchema.parse({
      categoryId: searchParams.get("categoryId") ?? undefined,
      availability: searchParams.get("availability") ?? undefined,
    });

    const [categories, items] = await Promise.all([
      getCategories(),
      getAdminMenuItems(parsed),
    ]);
    return okResponse({ categories, items });
  } catch (error: unknown) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(["admin"]);
    enforceRateLimit(`admin-write:${user.id}`, {
      windowMs: 60 * 1000,
      maxRequests: 60,
    });

    const body = await parseJsonBody(request);
    const parsed = createMenuItemSchema.parse(body);

    const item = await createMenuItem(parsed);
    revalidatePath("/");
    revalidatePath("/cashier");
    revalidatePath("/admin/menu");
    return okResponse({ item }, 201);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
