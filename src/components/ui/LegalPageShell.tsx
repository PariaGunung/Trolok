import Link from "next/link";
import { ArrowLeft, AlertTriangle, UtensilsCrossed } from "lucide-react";
import { getPublicRestaurantName } from "@/lib/env";

interface LegalPageShellProps {
  title: string;
  subtitle: string;
  lastUpdatedNote: string;
  children: React.ReactNode;
}

export function LegalPageShell({
  title,
  subtitle,
  lastUpdatedNote,
  children,
}: LegalPageShellProps) {
  const restaurantName = getPublicRestaurantName();

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="border-b border-border-warm bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
              <UtensilsCrossed className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">
              {restaurantName}
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border-warm bg-cream px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-linen"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Menu</span>
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6"
      >
        <div
          role="note"
          className="mb-7 flex items-start gap-3 rounded-2xl border border-amber-deep/25 bg-amber-soft px-4 py-3.5 text-sm text-amber-deep"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Draf Template — Wajib Dilengkapi Pemilik Usaha
            </p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Halaman ini adalah struktur draf awal berdasarkan perilaku nyata
              aplikasi {restaurantName}. Silakan ganti seluruh penanda{" "}
              <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">
                [WAJIB DIISI]
              </code>{" "}
              dan tinjau secara hukum sebelum dipublikasikan secara komersial.
            </p>
          </div>
        </div>

        <article className="rounded-3xl border border-border-warm bg-surface p-6 shadow-sm sm:p-10">
          <header className="border-b border-border-warm pb-5">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {subtitle}
            </p>
            <p className="mt-3 text-xs font-medium text-ink-muted">
              Status dokumen: {lastUpdatedNote}
            </p>
          </header>

          <div className="mt-7 space-y-6 text-sm leading-relaxed text-ink [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
            {children}
          </div>
        </article>
      </main>

      <footer className="border-t border-border-warm bg-surface">
        <nav
          aria-label="Tautan kebijakan"
          className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-5 text-xs font-medium text-ink-muted sm:px-6"
        >
          <Link href="/privacy" className="hover:text-ink hover:underline">
            Kebijakan Privasi
          </Link>
          <Link href="/terms" className="hover:text-ink hover:underline">
            Syarat &amp; Ketentuan
          </Link>
          <Link href="/refund-policy" className="hover:text-ink hover:underline">
            Pengembalian Dana
          </Link>
          <Link href="/cookies" className="hover:text-ink hover:underline">
            Kebijakan Cookie
          </Link>
        </nav>
      </footer>
    </div>
  );
}
