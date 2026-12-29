import type { Metadata } from "next";
import { getPublicRestaurantName } from "@/lib/env";
import { LegalPageShell } from "@/components/ui/LegalPageShell";

const restaurantName = getPublicRestaurantName();

export const metadata: Metadata = {
  title: `Kebijakan Privasi (Draf) — ${restaurantName}`,
  description: `Draf kebijakan privasi aplikasi katalog menu dan POS internal ${restaurantName}.`,
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      title="Kebijakan Privasi"
      subtitle="Menjelaskan data apa saja yang benar-benar dikumpulkan oleh aplikasi ini dan bagaimana pemilik usaha mengelola permintaan privasi Anda."
      lastUpdatedNote="Draf awal — tanggal berlaku [WAJIB DIISI PEMILIK RESTO]"
    >
      <section className="space-y-2">
        <h2>1. Prinsip Minimisasi Data</h2>
        <p>
          Website publik {restaurantName} berfungsi sebagai katalog menu dan
          tautan reservasi WhatsApp. Kami <strong>tidak menyediakan akun pelanggan,
          keranjang belanja online, maupun checkout mandiri</strong>.
        </p>
        <ul>
          <li>
            <strong>Pengunjung Publik:</strong> Aplikasi tidak meminta nama,
            email, alamat, atau nomor kartu pembayaran di website.
          </li>
          <li>
            <strong>Reservasi via WhatsApp:</strong> Saat Anda menekan tombol
            &ldquo;Reservasi / Chat CS&rdquo;, komunikasi berlangsung di luar
            sistem kami melalui layanan WhatsApp (tunduk pada kebijakan privasi
            WhatsApp/Meta).
          </li>
          <li>
            <strong>Transaksi Kasir Internal:</strong> Hanya data yang relevan
            untuk pencatatan pesanan yang disimpan (nomor order, menu, jumlah,
            harga snapshot, status, dan catatan opsional seperti nomor meja atau
            nama panggilan pemesan).
          </li>
          <li>
            <strong>Akun Staff (Cashier/Admin):</strong> Menyimpan nama tampilan,
            username, hash password (bcrypt), dan role untuk keperluan akses
            internal.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>2. SDK Pihak Ketiga &amp; Pelacakan</h2>
        <p>
          Saat ini aplikasi ini <strong>tidak memuat SDK analitik, piksel iklan,
          atau pelacak pihak ketiga</strong>. Font dimuat melalui mekanisme
          bundling Next.js (<code>next/font/google</code>).
        </p>
      </section>

      <section className="space-y-2">
        <h2>3. Batas Usia &amp; Persetujuan Anak</h2>
        <p>
          Website ini bersifat informatif dan tidak ditujukan untuk mengumpulkan
          data pribadi anak secara langsung. Untuk reservasi meja atau pemesanan
          oleh anak di bawah umur, silakan didampingi orang tua atau wali.
        </p>
        <p className="text-ink-muted">
          Penyesuaian kebijakan batas usia sesuai peraturan setempat (mis. UU
          PDP Indonesia): <code>[WAJIB DIISI PEMILIK RESTO]</code>.
        </p>
      </section>

      <section className="space-y-2">
        <h2>4. Penghapusan &amp; Koreksi Data</h2>
        <p>
          Jika terdapat nama panggilan atau catatan pribadi Anda pada pesan
          WhatsApp maupun catatan order internal yang ingin dikoreksi atau
          dihapus, Anda dapat mengajukan permintaan kepada pengelola usaha
          melalui kontak resmi di bawah ini (selama tidak bertentangan dengan
          kewajiban pencatatan akuntansi/pajak yang berlaku):
        </p>
        <ul>
          <li>
            Email Privasi: <code>[WAJIB DIISI: email resmi usaha]</code>
          </li>
          <li>
            WhatsApp CS: <code>[WAJIB DIISI: nomor WhatsApp resmi]</code>
          </li>
          <li>
            Jangka waktu penyimpanan data transaksi:{" "}
            <code>[WAJIB DIISI PEMILIK RESTO]</code>
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>5. Komunikasi Promosi / Berhenti Berlangganan</h2>
        <p>
          Aplikasi Trolok <strong>tidak mengirim email promosi, newsletter, atau
          pesan pemasaran otomatis</strong>, sehingga tidak ada daftar langganan
          email yang dikelola di aplikasi ini. Apabila suatu saat CS menghubungi
          Anda untuk promosi melalui WhatsApp, Anda dapat berhenti menerima pesan
          dengan membalas <strong>&ldquo;BERHENTI&rdquo;</strong> atau
          menghubungi kontak resmi di atas.
        </p>
      </section>
    </LegalPageShell>
  );
}
