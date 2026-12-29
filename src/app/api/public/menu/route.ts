import { handleApiError, okResponse } from "@/lib/api-response";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { categoryQuerySchema } from "@/modules/menu/schema";
import { getMenuCatalog } from "@/modules/menu/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const clientIp = getClientIp(request);
    enforceRateLimit(`public-menu:${clientIp}`, {
      windowMs: 60 * 1000,
      maxRequests: 120,
    });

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
