import { prisma } from "@/lib/db";
import { AppError } from "@/lib/api-response";
import { hashPassword, verifyPassword } from "./password";
import {
  readSessionTokenFromCookies,
  signSessionToken,
  verifySessionToken,
  type SessionUser,
} from "./session";
import type { LoginInput } from "./schema";

// Hash pembanding dari nilai acak, dibuat sekali per proses, agar waktu respons
// sama untuk username yang ada maupun tidak ada.
let dummyHash: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(crypto.randomUUID());
  return dummyHash;
}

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

  const valid = await verifyPassword(
    input.password,
    found?.passwordHash ?? (await getDummyHash())
  );
  if (!found || !found.isActive || !valid) {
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
