import { prisma } from "@/lib/db";
import { AppError } from "@/lib/api-response";
import { verifyPassword } from "./password";
import {
  readSessionTokenFromCookies,
  signSessionToken,
  verifySessionToken,
  type SessionUser,
} from "./session";
import type { LoginInput } from "./schema";

export async function authenticateUser(
  input: LoginInput
): Promise<{ user: SessionUser; token: string }> {
  const found = await prisma.user.findUnique({
    where: { username: input.username },
    select: {
      id: true,
      name: true,
      username: true,
      passwordHash: true,
      role: true,
      isActive: true,
    },
  });

  if (!found || !found.isActive) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Username atau password tidak sesuai."
    );
  }

  const valid = await verifyPassword(input.password, found.passwordHash);
  if (!valid) {
    throw new AppError(
      401,
      "INVALID_CREDENTIALS",
      "Username atau password tidak sesuai."
    );
  }

  const user: SessionUser = {
    id: found.id,
    name: found.name,
    username: found.username,
    role: found.role,
  };

  const token = await signSessionToken({
    userId: user.id,
    role: user.role,
  });

  return { user, token };
}

export async function getCurrentSessionUser(): Promise<SessionUser | null> {
  const token = await readSessionTokenFromCookies();
  if (!token) {
    return null;
  }

  const payload = await verifySessionToken(token);
  if (!payload) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
  };
}
