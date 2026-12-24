import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, UtensilsCrossed } from "lucide-react";
import { getPublicRestaurantName } from "@/lib/env";
import { getCurrentSessionUser } from "@/modules/auth/service";
import { LoginForm } from "@/modules/auth/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const existingUser = await getCurrentSessionUser();
  if (existingUser) {
    redirect(existingUser.role === "admin" ? "/admin" : "/cashier");
  }

  const restaurantName = getPublicRestaurantName();

  return (
    <main id="konten-utama" className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white shadow-sm">
            <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink">
            {restaurantName}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Login internal untuk Cashier dan Admin.
          </p>
        </div>

        <div className="rounded-3xl border border-border-warm bg-surface p-7 shadow-[0_14px_40px_-24px_rgba(35,28,22,0.25)]">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-ink-muted">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium transition hover:text-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Katalog Menu Publik</span>
          </Link>
        </p>
      </div>
    </main>
  );
}
