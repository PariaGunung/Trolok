import Link from "next/link";
import { MessageCircle, UtensilsCrossed, Clock, MapPin } from "lucide-react";
import { getPublicRestaurantName } from "@/lib/env";
import { getBusinessDetails } from "@/lib/business";
import { buildWhatsappReservationUrl } from "@/lib/whatsapp";
import { getMenuCatalog } from "@/modules/menu/service";
import { PublicMenuCatalog } from "@/modules/menu/components/PublicMenuCatalog";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
  const restaurantName = getPublicRestaurantName();
  const business = getBusinessDetails();
  const whatsappUrl = buildWhatsappReservationUrl();
  const catalog = await getMenuCatalog();

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border-warm bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
              <UtensilsCrossed className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight">
              {restaurantName}
            </span>
          </Link>

          <a
            id="btn-header-whatsapp"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Reservasi / Chat CS</span>
          </a>
        </div>
      </header>

      <main id="konten-utama" className="flex-1">
        {/* Editorial Hero */}
        <section className="border-b border-border-warm bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl">
                Lihat menu dan harga terbaru kami.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
                Jelajahi menu lengkap {restaurantName} beserta harga dan
                ketersediaan terbaru. Seluruh pemesanan makanan dan minuman
                dicatat langsung melalui kasir di lokasi.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  id="btn-hero-whatsapp"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
                >
                  <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>Reservasi Meja via WhatsApp</span>
                </a>
                <a
                  href="#daftar-menu-heading"
                  className="inline-flex items-center rounded-xl border border-border-warm bg-cream px-5 py-3 text-sm font-semibold text-ink transition hover:bg-linen"
                >
                  Lihat Menu
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {business.hours}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  Dine-in &amp; Takeaway langsung di kasir
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Single-Source-of-Truth Catalog */}
        <PublicMenuCatalog
          categories={catalog.categories}
          items={catalog.items}
        />

        {/* WhatsApp Reservation Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-border-warm bg-linen p-7 sm:flex-row sm:items-center sm:p-9">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
                Ingin reservasi meja untuk keluarga atau rapat?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Hubungi Customer Service kami melalui WhatsApp dengan template
                pesan otomatis untuk memastikan ketersediaan meja.
              </p>
            </div>
            <a
              id="btn-footer-whatsapp"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-basil px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <MessageCircle className="h-4.5 w-4.5" aria-hidden="true" />
              <span>Chat CS WhatsApp</span>
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-warm bg-surface pb-24">
        <div className="mx-auto max-w-6xl px-4 pt-6 text-xs leading-relaxed text-ink-muted sm:px-6">
          <address className="not-italic">
            {business.legalName} · {business.address}
            <br />
            Email: {business.email} · WhatsApp: {business.phone}
          </address>
          <p className="mt-2">Foto menu adalah ilustrasi buatan AI; sajian asli dapat berbeda.</p>
          <nav aria-label="Informasi legal" className="mt-3 flex flex-wrap gap-4 underline underline-offset-4">
            <Link href="/privacy">Privasi</Link>
            <Link href="/terms">Syarat Layanan</Link>
            <Link href="/refund">Pengembalian Dana</Link>
            <Link href="/cookies">Cookie</Link>
          </nav>
        </div>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:px-6">
          <p>
            &copy; {new Date().getFullYear()} {restaurantName}. Katalog menu
            publik resmi.
          </p>
          <Link
            href="/login"
            className="font-medium text-ink-muted underline-offset-4 transition hover:text-ink hover:underline"
          >
            Login Staff (Cashier / Admin)
          </Link>
        </div>
      </footer>
    </div>
  );
}
