"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UtensilsCrossed,
  ShieldCheck,
  LayoutGrid,
  ClipboardList,
  ArrowLeft,
} from "lucide-react";
import type { SessionUser } from "@/modules/auth/session";
import { LogoutButton } from "@/modules/auth/components/LogoutButton";

interface StaffTopbarProps {
  user: SessionUser;
  active?: "cashier" | "admin-orders" | "admin-menu" | "admin-print";
  restaurantName: string;
}

export function StaffTopbar({ user, restaurantName }: StaffTopbarProps) {
  const pathname = usePathname();

  const isCashier = pathname.startsWith("/cashier");
  const isAdminMenu = pathname.startsWith("/admin/menu");
  const isAdminOrders =
    pathname === "/admin" || pathname.startsWith("/admin/print");

  const navBase =
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition";
  const activeStyle = "bg-brand text-white shadow-sm";
  const idleStyle = "text-ink-muted hover:bg-linen hover:text-ink";

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border-warm bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-4">
          <Link
            href={user.role === "admin" ? "/admin" : "/cashier"}
            className="flex items-center gap-2.5 text-ink"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
              <UtensilsCrossed className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <span className="block font-display text-lg font-semibold tracking-tight">
                {restaurantName}
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                {user.role === "admin" ? "Panel Admin" : "Panel Cashier"}
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi internal"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href="/cashier"
              className={`${navBase} ${isCashier ? activeStyle : idleStyle}`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>Input Order</span>
            </Link>

            {user.role === "admin" && (
              <>
                <Link
                  href="/admin"
                  className={`${navBase} ${isAdminOrders ? activeStyle : idleStyle}`}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Monitor Order</span>
                </Link>
                <Link
                  href="/admin/menu"
                  className={`${navBase} ${isAdminMenu ? activeStyle : idleStyle}`}
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  <span>Kelola Menu</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden items-center gap-1 text-xs font-medium text-ink-muted transition hover:text-brand sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Katalog Publik</span>
          </Link>
          <div className="hidden text-right leading-tight sm:block">
            <p className="text-sm font-semibold text-ink">{user.name}</p>
            <p className="text-[11px] uppercase tracking-wider text-ink-muted">
              Role: {user.role}
            </p>
          </div>
          <LogoutButton />
        </div>
      </div>

      {/* Mobile secondary nav */}
      <nav
        aria-label="Navigasi internal mobile"
        className="flex items-center gap-1 overflow-x-auto border-t border-border-warm px-4 py-2 md:hidden"
      >
        <Link
          href="/cashier"
          className={`${navBase} shrink-0 ${isCashier ? activeStyle : idleStyle}`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>Input Order</span>
        </Link>
        {user.role === "admin" && (
          <>
            <Link
              href="/admin"
              className={`${navBase} shrink-0 ${isAdminOrders ? activeStyle : idleStyle}`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Monitor</span>
            </Link>
            <Link
              href="/admin/menu"
              className={`${navBase} shrink-0 ${isAdminMenu ? activeStyle : idleStyle}`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
