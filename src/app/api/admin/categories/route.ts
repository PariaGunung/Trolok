import { revalidatePath } from "next/cache";
import {
  assertSameOrigin,
  handleApiError,
  okResponse,
  parseJsonBody,
} from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createCategorySchema } from "@/modules/menu/schema";
import { createCategory, getCategories } from "@/modules/menu/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const categories = await getCategories();
    return okResponse({ categories });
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
    const parsed = createCategorySchema.parse(body);

    const category = await createCategory(parsed);
    revalidatePath("/");
    revalidatePath("/cashier");
    revalidatePath("/admin/menu");
    return okResponse({ category }, 201);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
