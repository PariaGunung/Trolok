import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/modules/auth/service";
import type { SessionUser } from "@/modules/auth/session";

/**
 * Wajib dipanggil di setiap halaman /admin sebelum mengambil data.
 * Cek role di layout saja tidak cukup: segmen halaman tetap bisa dirender
 * terpisah dari layout, sehingga datanya ikut terkirim ke browser.
 */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "admin") {
    redirect("/cashier");
  }
  return user;
}
