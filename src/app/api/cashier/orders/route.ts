import { assertRateLimit } from "@/lib/rate-limit";
import {
  assertSameOrigin,
  handleApiError,
  okResponse,
  parseJsonBody,
} from "@/lib/api-response";
import { requireRole } from "@/lib/auth-guard";
import { createOrderSchema, dateQuerySchema } from "@/modules/orders/schema";
import {
  createOrder,
  getCashierOrdersForDate,
} from "@/modules/orders/service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireRole(["cashier", "admin"]);
    const { searchParams } = new URL(request.url);
    const rawDate = searchParams.get("date");
    const date = rawDate ? dateQuerySchema.parse(rawDate) : undefined;

    const result = await getCashierOrdersForDate(user.id, date);
    return okResponse(result);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(["cashier", "admin"]);
    assertRateLimit(`order:${user.id}`, 60, 60_000);
    const body = await parseJsonBody(request);
    const parsed = createOrderSchema.parse(body);

    const { order, replayed } = await createOrder(user.id, parsed);
    return okResponse({ order, replayed }, replayed ? 200 : 201);
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
