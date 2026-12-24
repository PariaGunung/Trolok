import { assertRateLimit, getClientIp } from "@/lib/rate-limit";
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
    const ip = getClientIp(request);
    assertRateLimit(`login-ip:${ip}`, 30, 15 * 60_000);
    const body = await parseJsonBody(request);
    const parsed = loginSchema.parse(body);
    assertRateLimit(`login-user:${parsed.username}:${ip}`, 5, 15 * 60_000);
    assertRateLimit(`login-user-all:${parsed.username}`, 50, 15 * 60_000);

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
