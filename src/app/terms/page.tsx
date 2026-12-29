import type { Metadata } from "next";
import { getPublicRestaurantName } from "@/lib/env";
import { LegalPageShell } from "@/components/ui/LegalPageShell";

const restaurantName = getPublicRestaurantName();

export const metadata: Metadata = {
  title: `Syarat & Ketentuan (Draf) — ${restaurantName}`,
  description: `Draf syarat dan ketentuan penggunaan katalog menu ${restaurantName}.`,
};

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Syarat & Ketentuan"
      subtitle="Ketentuan dasar penggunaan website katalog menu publik dan detail usaha."
      lastUpdatedNote="Draf awal — tanggal berlaku [WAJIB DIISI PEMILIK RESTO]"
    >
      <section className="space-y-2">
        <h2>1. Informasi Usaha</h2>
        <ul>
          <li>
            Nama Usaha / Merek: <strong>{restaurantName}</strong>
          </li>
          <li>
            Nama Badan Hukum / Pemilik:{" "}
            <code>[WAJIB DIISI PEMILIK RESTO]</code>
          </li>
          <li>
            Alamat Lengkap Restoran:{" "}
            <code>[WAJIB DIISI PEMILIK RESTO]</code>
          </li>
          <li>
            NIB / Izin Usaha (opsional):{" "}
            <code>[WAJIB DIISI PEMILIK RESTO]</code>
          </li>
          <li>
            Kontak Resmi (Email &amp; Telepon):{" "}
            <code>[WAJIB DIISI PEMILIK RESTO]</code>
          </li>
          <li>
            Jam Operasional Resmi:{" "}
            <code>[WAJIB KONFIRMASI — saat ini tampil 10.00–22.00 WIB]</code>
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>2. Sifat Katalog &amp; Harga</h2>
        <ul>
          <li>
            Website publik hanya menampilkan informasi daftar menu, harga, dan
            status ketersediaan (<strong>Tersedia</strong> /{" "}
            <strong>Habis</strong>). Pemesanan resmi wajib dicatat langsung
            melalui kasir di lokasi.
          </li>
          <li>
            Harga tercantum dalam Rupiah. Aplikasi Trolok tidak menambahkan
            biaya tersembunyi di sisi website. Ketentuan pajak restoran (PB1)
            atau biaya layanan (jika ada):{" "}
            <code>[WAJIB DIISI: sudah termasuk harga / dihitung terpisah di kasir]</code>.
          </li>
          <li>
            Harga yang mengikat pada sebuah transaksi adalah harga yang disalin
            (<em>price snapshot</em>) pada saat order disimpan oleh kasir.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>3. Penggunaan yang Diizinkan &amp; Akses Internal</h2>
        <p>
          Panel <code>/cashier</code> dan <code>/admin</code> hanya diperuntukkan
          bagi pegawai yang memiliki akun resmi. Dilarang mencoba mengakses,
          memodifikasi, atau mengganggu sistem di luar hak akses yang diberikan.
        </p>
      </section>

      <section className="space-y-2">
        <h2>4. Lisensi Gambar &amp; Hak Kekayaan Intelektual</h2>
        <p>
          Teks, logo, dan foto menu di website ini merupakan aset{" "}
          {restaurantName} atau digunakan sesuai catatan lisensi internal (lihat{" "}
          <code>SECURITY_AUDIT.md</code>). Status kepemilikan/lisensi foto menu
          untuk penggunaan komersial: <code>[WAJIB DIVERIFIKASI PEMILIK RESTO]</code>.
        </p>
      </section>

      <section className="space-y-2">
        <h2>5. Hukum yang Berlaku</h2>
        <p>
          Ketentuan ini diatur berdasarkan hukum yang berlaku di Republik
          Indonesia (jurisdiksi penyelesaian sengketa:{" "}
          <code>[WAJIB DIISI KOTA/PENGADILAN PEMILIK RESTO]</code>).
        </p>
      </section>
    </LegalPageShell>
  );
}
