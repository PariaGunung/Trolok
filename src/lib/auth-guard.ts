import type { UserRole } from "@prisma/client";
import { AppError } from "@/lib/api-response";
import { getCurrentSessionUser } from "@/modules/auth/service";
import type { SessionUser } from "@/modules/auth/session";

export async function requireSession(): Promise<SessionUser> {
  const user = await getCurrentSessionUser();
  if (!user) {
    throw new AppError(
      401,
      "UNAUTHORIZED",
      "Silakan login terlebih dahulu untuk mengakses layanan ini."
    );
  }
  return user;
}

export async function requireRole(
  allowedRoles: ReadonlyArray<UserRole>
): Promise<SessionUser> {
  const user = await requireSession();
  if (!allowedRoles.includes(user.role)) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Akun Anda tidak memiliki izin untuk mengakses resource ini."
    );
  }
  return user;
}
