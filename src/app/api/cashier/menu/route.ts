import { handleApiError, okResponse } from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { categoryQuerySchema } from "@/modules/menu/schema";
import { getMenuCatalog } from "@/modules/menu/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireRole(["cashier", "admin"]);

    const { searchParams } = new URL(request.url);
    const parsed = categoryQuerySchema.parse({
      category: searchParams.get("category") ?? undefined,
      q: searchParams.get("q") ?? undefined,
    });

    const catalog = await getMenuCatalog({
      categorySlug: parsed.category,
      query: parsed.q,
    });
    return okResponse(catalog);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
