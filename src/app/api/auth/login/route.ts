import {
  assertSameOrigin,
  handleApiError,
  okResponse,
  parseJsonBody,
} from "@/lib/api-response";
import { loginSchema } from "@/modules/auth/schema";
import { authenticateUser } from "@/modules/auth/service";
import {
  SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  shouldUseSecureCookie,
} from "@/modules/auth/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = await parseJsonBody(request);
    const parsed = loginSchema.parse(body);

    const { user, token } = await authenticateUser(parsed);
    const response = okResponse({ user });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      buildSessionCookieOptions(shouldUseSecureCookie(request))
    );
    return response;
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
