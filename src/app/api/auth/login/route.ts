import {
  assertSameOrigin,
  handleApiError,
  okResponse,
  parseJsonBody,
} from "@/lib/api-response";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/modules/auth/schema";
import { authenticateUser } from "@/modules/auth/service";
import {
  SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  shouldUseSecureCookie,
} from "@/modules/auth/session";

const LOGIN_RATE_LIMIT = {
  windowMs: 5 * 60 * 1000, // 5 menit
  maxRequests: 10,
  message:
    "Terlalu banyak percobaan login. Silakan tunggu beberapa menit lalu coba lagi.",
};

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const clientIp = getClientIp(request);
    enforceRateLimit(`login:ip:${clientIp}`, {
      ...LOGIN_RATE_LIMIT,
      maxRequests: 20,
    });

    const body = await parseJsonBody(request, 8 * 1024);
    const parsed = loginSchema.parse(body);

    enforceRateLimit(
      `login:${clientIp}:${parsed.username}`,
      LOGIN_RATE_LIMIT
    );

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
