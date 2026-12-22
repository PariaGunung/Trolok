import { handleApiError, okResponse } from "@/lib/api-response";
import { requireSession } from "@/lib/auth-guard";

export async function GET() {
  try {
    const user = await requireSession();
    return okResponse({ user });
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
