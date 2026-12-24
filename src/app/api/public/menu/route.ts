import { assertRateLimit, getClientIp } from "@/lib/rate-limit";
import { handleApiError, okResponse } from "@/lib/api-response";
import { categoryQuerySchema } from "@/modules/menu/schema";
import { getMenuCatalog } from "@/modules/menu/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    assertRateLimit(`public-menu:${getClientIp(request)}`, 120, 60_000);
    const { searchParams } = new URL(request.url);
    const parsed = categoryQuerySchema.parse({
      category: searchParams.get("category") ?? undefined,
    });

    const catalog = await getMenuCatalog({
      categorySlug: parsed.category,
    });
    return okResponse(catalog);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
