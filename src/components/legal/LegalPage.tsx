import Link from "next/link";
import { getBusinessDetails } from "@/lib/business";

export interface LegalSection {
  title: string;
  body: string[];
}

export function LegalPage({ title, sections }: { title: string; sections: LegalSection[] }) {
  const business = getBusinessDetails();

  return (
    <main id="konten-utama" className="mx-auto min-h-screen max-w-2xl px-4 py-10 text-ink sm:px-6">
      <Link href="/" className="text-sm font-medium text-brand underline underline-offset-4">
        Kembali ke katalog menu
      </Link>
      <h1 className="mt-6 font-display text-3xl font-semibold">{title}</h1>
      <p className="mt-2 rounded-xl bg-amber-soft px-3.5 py-2.5 text-sm text-amber-deep">
        DRAF. Belum ditinjau secara hukum. Isi semua penanda [WAJIB DIISI] sebelum dipublikasikan.
      </p>

      {sections.map((section) => (
        <section key={section.title} className="mt-7">
          <h2 className="font-display text-xl font-semibold">{section.title}</h2>
          {section.body.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-sm leading-relaxed text-ink-muted">
              {paragraph}
            </p>
          ))}
        </section>
      ))}

      <section className="mt-7">
        <h2 className="font-display text-xl font-semibold">Kontak</h2>
        <address className="mt-2 text-sm not-italic leading-relaxed text-ink-muted">
          {business.name} ({business.legalName})
          <br />
          {business.address}
          <br />
          Email: {business.email}
          <br />
          WhatsApp: {business.phone}
        </address>
      </section>
    </main>
  );
}
