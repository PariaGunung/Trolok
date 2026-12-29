import Link from "next/link";
import { MessageCircle, UtensilsCrossed, Clock, MapPin } from "lucide-react";
import { getPublicRestaurantName } from "@/lib/env";
import { buildWhatsappReservationUrl } from "@/lib/whatsapp";
import { getMenuCatalog } from "@/modules/menu/service";
import { PublicMenuCatalog } from "@/modules/menu/components/PublicMenuCatalog";
import { CookieNoticeBanner } from "@/components/ui/CookieNoticeBanner";

export const dynamic = "force-dynamic";

export default async function PublicHomePage() {
  const restaurantName = getPublicRestaurantName();
  const whatsappUrl = buildWhatsappReservationUrl();
  const catalog = await getMenuCatalog();

  return (
    <div className="flex min-h-screen flex-col bg-cream pb-20 sm:pb-0">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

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

      <main id="main-content" className="flex-1">
        {/* Editorial Hero */}
        <section className="border-b border-border-warm bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-5xl">
                Masakan hangat setiap hari, disajikan segar dari dapur kami.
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
                  Buka setiap hari, 10.00 – 22.00 WIB
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  Dine-in &amp; Takeaway langsung di kasir
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                Harga tercantum dalam Rupiah. Tidak ada checkout online atau biaya
                tersembunyi di website ini; ketentuan pajak/biaya layanan (bila
                ada) dikonfirmasi langsung di kasir.
              </p>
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
      <footer className="border-t border-border-warm bg-surface">
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 text-xs text-ink-muted sm:px-6">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-center sm:text-left">
              &copy; {new Date().getFullYear()} {restaurantName}. Alamat usaha:{" "}
              <span>[Wajib diisi pemilik resto]</span>.
            </p>
            <Link
              href="/login"
              className="font-medium text-ink underline-offset-4 transition hover:text-brand hover:underline"
            >
              Login Staff (Cashier / Admin)
            </Link>
          </div>

          <nav
            aria-label="Tautan kebijakan dan informasi"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border-warm/70 pt-4 sm:justify-start"
          >
            <Link href="/privacy" className="hover:text-ink hover:underline">
              Kebijakan Privasi
            </Link>
            <Link href="/terms" className="hover:text-ink hover:underline">
              Syarat &amp; Ketentuan
            </Link>
            <Link
              href="/refund-policy"
              className="hover:text-ink hover:underline"
            >
              Kebijakan Pengembalian Dana
            </Link>
            <Link href="/cookies" className="hover:text-ink hover:underline">
              Kebijakan Cookie
            </Link>
          </nav>
        </div>
      </footer>

      <CookieNoticeBanner />
    </div>
  );
}
