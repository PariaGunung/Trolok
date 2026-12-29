import type { Metadata } from "next";
import { getPublicRestaurantName } from "@/lib/env";
import { LegalPageShell } from "@/components/ui/LegalPageShell";

const restaurantName = getPublicRestaurantName();

export const metadata: Metadata = {
  title: `Kebijakan Pengembalian Dana (Draf) — ${restaurantName}`,
  description: `Draf kebijakan pembatalan dan pengembalian dana untuk transaksi kasir ${restaurantName}.`,
};

export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      title="Kebijakan Pengembalian Dana & Pembatalan"
      subtitle="Panduan umum penanganan koreksi pesanan, pembatalan, dan pengembalian dana untuk transaksi yang dicatat melalui kasir."
      lastUpdatedNote="Draf awal — kebijakan final [WAJIB DIISI PEMILIK RESTO]"
    >
      <section className="space-y-2">
        <h2>1. Transaksi Resmi</h2>
        <p>
          Website publik tidak memproses pembayaran online. Seluruh pembayaran
          dan verifikasi pengembalian dana dilakukan secara langsung melalui
          kasir atau pengelola {restaurantName} berdasarkan nomor order/struk
          resmi.
        </p>
      </section>

      <section className="space-y-2">
        <h2>2. Kondisi Pembatalan &amp; Koreksi</h2>
        <ul>
          <li>
            <strong>Kesalahan Input / Item Habis:</strong> Jika menu ternyata
            habis atau terjadi kesalahan pencatatan sebelum makanan diproses,
            kasir/admin dapat memproses penggantian menu atau penyesuaian sesuai
            kebijakan usaha.
          </li>
          <li>
            <strong>Pembatalan Reservasi WhatsApp:</strong> Batas waktu
            pembatalan atau perubahan jadwal reservasi:{" "}
            <code>[WAJIB DIISI PEMILIK RESTO]</code>.
          </li>
          <li>
            <strong>Kondisi Pengembalian Dana / Komplain Kualitas:</strong>{" "}
            <code>[WAJIB DIISI: mis. batas waktu pelaporan &amp; bukti struk]</code>.
          </li>
          <li>
            <strong>Metode &amp; Estimasi Waktu Pengembalian:</strong>{" "}
            <code>[WAJIB DIISI: tunai / transfer / jumlah hari kerja]</code>.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2>3. Kontak Bantuan</h2>
        <p>
          Untuk pertanyaan terkait transaksi atau struk, silakan hubungi kasir
          secara langsung atau kontak resmi:{" "}
          <code>[WAJIB DIISI: nomor WhatsApp / email resmi usaha]</code>.
        </p>
      </section>
    </LegalPageShell>
  );
}
