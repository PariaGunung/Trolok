import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { getPublicRestaurantName } from "@/lib/env";
import { getCurrentSessionUser } from "@/modules/auth/service";
import { StaffTopbar } from "@/components/ui/StaffTopbar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }

  const restaurantName = getPublicRestaurantName();

  // Strict RBAC guard on Server Component layer: cashier cannot view any /admin/** page
  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col bg-cream">
        <StaffTopbar
          user={user}
          active="cashier"
          restaurantName={restaurantName}
        />
        <main id="konten-utama" className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson-soft text-crimson">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold text-ink">
            403 — Akses Ditolak
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Akun Anda memiliki role <strong>{user.role}</strong>. Halaman Admin
            (monitor order, cetak rekap, dan manajemen harga/menu) hanya dapat
            diakses oleh akun <strong>admin</strong>.
          </p>
          <Link
            href="/cashier"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Panel Cashier</span>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <StaffTopbar
        user={user}
        active="admin-orders"
        restaurantName={restaurantName}
      />
      <main id="konten-utama" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
