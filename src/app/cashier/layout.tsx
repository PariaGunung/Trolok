import { redirect } from "next/navigation";
import { getPublicRestaurantName } from "@/lib/env";
import { getCurrentSessionUser } from "@/modules/auth/service";
import { StaffTopbar } from "@/components/ui/StaffTopbar";

export const dynamic = "force-dynamic";

export default async function CashierLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <StaffTopbar
        user={user}
        active="cashier"
        restaurantName={getPublicRestaurantName()}
      />
      <main id="konten-utama" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
