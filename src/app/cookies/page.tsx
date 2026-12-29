import type { Metadata } from "next";
import { getPublicRestaurantName } from "@/lib/env";
import { LegalPageShell } from "@/components/ui/LegalPageShell";

const restaurantName = getPublicRestaurantName();

export const metadata: Metadata = {
  title: `Kebijakan Cookie (Draf) — ${restaurantName}`,
  description: `Rincian penggunaan cookie esensial pada aplikasi ${restaurantName}.`,
};

export default function CookiePolicyPage() {
  return (
    <LegalPageShell
      title="Kebijakan Cookie"
      subtitle="Rincian transparan seluruh cookie dan penyimpanan lokal yang benar-benar dipakai oleh aplikasi ini."
      lastUpdatedNote="Sesuai kode repo saat ini — tinjau kembali bila ada integrasi baru"
    >
      <section className="space-y-2">
        <h2>1. Cookie &amp; Penyimpanan Lokal yang Digunakan</h2>
        <p>
          Kami tidak menggunakan cookie iklan, pelacakan lintas situs, atau
          cookie analitik pihak ketiga. Berikut daftar lengkapnya:
        </p>
        <div className="overflow-x-auto rounded-xl border border-border-warm">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-border-warm bg-linen/70 text-ink">
              <tr>
                <th className="px-3 py-2.5 font-semibold">Nama</th>
                <th className="px-3 py-2.5 font-semibold">Jenis</th>
                <th className="px-3 py-2.5 font-semibold">Tujuan</th>
                <th className="px-3 py-2.5 font-semibold">Masa Berlaku</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm">
              <tr>
                <td className="px-3 py-2.5 font-mono">trolok_session</td>
                <td className="px-3 py-2.5">
                  Cookie esensial (<code>HttpOnly</code>, <code>SameSite=Lax</code>)
                </td>
                <td className="px-3 py-2.5">
                  Menjaga sesi login khusus staff Cashier &amp; Admin. Tidak
                  dipasang untuk pengunjung katalog publik.
                </td>
                <td className="px-3 py-2.5">12 jam (atau saat Logout)</td>
              </tr>
              <tr>
                <td className="px-3 py-2.5 font-mono">
                  trolok_cookie_notice_dismissed
                </td>
                <td className="px-3 py-2.5">
                  <code>localStorage</code> browser
                </td>
                <td className="px-3 py-2.5">
                  Mengingat bahwa Anda sudah menutup banner pemberitahuan cookie.
                  Tidak dikirim ke server.
                </td>
                <td className="px-3 py-2.5">Hingga data browser dihapus</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <h2>2. Mengelola atau Menghapus Cookie</h2>
        <p>
          Anda dapat menghapus cookie dan <code>localStorage</code> kapan saja
          melalui pengaturan privasi browser Anda. Menonaktifkan cookie hanya
          akan memengaruhi fungsi login internal untuk staff Cashier/Admin;
          katalog menu publik tetap dapat dilihat sepenuhnya.
        </p>
      </section>
    </LegalPageShell>
  );
}
