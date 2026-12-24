import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kebijakan Privasi" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Kebijakan Privasi"
      sections={[
        { title: "Pengunjung website", body: [
          "Katalog menu dapat dilihat tanpa akun. Website tidak memiliki formulir pelanggan, keranjang, pembayaran, ataupun alat analitik dan iklan.",
          "Penyedia hosting dapat mencatat data teknis seperti alamat IP. [WAJIB DIISI: nama penyedia hosting dan lama penyimpanan log]",
        ] },
        { title: "Pesanan di kasir", body: [
          "Kasir mencatat item pesanan dan catatan opsional, yang dapat berisi nomor meja atau nama pemesan. Data ini dipakai untuk melayani pesanan dan pembukuan.",
          "Lama penyimpanan: [WAJIB DIISI: masa simpan data transaksi dan catatan pesanan].",
        ] },
        { title: "Akun staf", body: [
          "Untuk staf disimpan nama, username, peran, dan hash password. Password asli tidak disimpan.",
        ] },
        { title: "WhatsApp", body: [
          "Tombol reservasi membuka WhatsApp. Pesan yang Anda kirim diproses oleh WhatsApp sesuai kebijakan privasinya sendiri.",
        ] },
        { title: "Anak-anak", body: [
          "Website tidak sengaja mengumpulkan data anak. Reservasi untuk anak sebaiknya dilakukan oleh orang tua atau wali.",
        ] },
        { title: "Akses dan penghapusan data", body: [
          "Anda dapat meminta akses, perbaikan, atau penghapusan nama dan catatan pribadi Anda melalui kontak di bawah. Catatan nominal transaksi dapat tetap disimpan untuk pembukuan.",
          "Waktu tanggapan: [WAJIB DIISI: batas waktu menanggapi permintaan].",
        ] },
      ]}
    />
  );
}
