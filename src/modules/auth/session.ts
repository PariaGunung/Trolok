import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserRole } from "@prisma/client";
import { getServerEnv } from "@/lib/env";

export const SESSION_COOKIE_NAME = "trolok_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 jam (1 shift panjang)

export interface SessionTokenPayload {
  userId: string;
  role: UserRole;
}

export interface SessionUser {
  id: string;
  name: string;
  username: string;
  role: UserRole;
}

function getSecretKey(): Uint8Array {
  const { SESSION_SECRET } = getServerEnv();
  return new TextEncoder().encode(SESSION_SECRET);
}

export async function signSessionToken(
  payload: SessionTokenPayload
): Promise<string> {
  const secretKey = getSecretKey();
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionToken(
  token: string
): Promise<SessionTokenPayload | null> {
  try {
    const secretKey = getSecretKey();
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    const userId = payload.sub;
    const role = payload.role;
    if (
      typeof userId !== "string" ||
      (role !== "cashier" && role !== "admin")
    ) {
      return null;
    }
    return { userId, role };
  } catch {
    return null;
  }
}

export function shouldUseSecureCookie(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto === "https") {
    return true;
  }
  return request.url.startsWith("https://");
}

export function buildSessionCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}

export function buildClearSessionCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: 0,
  };
}

export async function readSessionTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}
