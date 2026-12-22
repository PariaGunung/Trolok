import {
  assertSameOrigin,
  handleApiError,
  okResponse,
} from "@/lib/api-response";
import {
  SESSION_COOKIE_NAME,
  buildClearSessionCookieOptions,
  shouldUseSecureCookie,
} from "@/modules/auth/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const response = okResponse({ loggedOut: true });
    response.cookies.set(
      SESSION_COOKIE_NAME,
      "",
      buildClearSessionCookieOptions(shouldUseSecureCookie(request))
    );
    return response;
  } catch (error: unknown) {
    return handleApiError(error);
  }
}
