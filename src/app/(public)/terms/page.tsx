import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Syarat Layanan" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Syarat Layanan"
      sections={[
        { title: "Fungsi website", body: [
          "Website ini hanya menampilkan katalog menu. Pemesanan dan pembayaran dilakukan langsung di kasir.",
        ] },
        { title: "Harga dan ketersediaan", body: [
          "Harga dan status Tersedia/Habis diperbarui oleh pengelola dan dapat berubah. Harga yang berlaku adalah harga saat pesanan dicatat kasir.",
          "Pajak dan biaya layanan: [WAJIB DIISI: apakah harga sudah termasuk pajak dan biaya layanan, beserta besarannya].",
        ] },
        { title: "Reservasi", body: [
          "Menghubungi kami lewat WhatsApp belum berarti meja sudah dipesan. Reservasi berlaku setelah dikonfirmasi.",
          "Ketentuan keterlambatan dan uang muka: [WAJIB DIISI: ketentuan reservasi].",
        ] },
        { title: "Foto menu", body: [
          "Foto menu bawaan adalah ilustrasi buatan AI; sajian asli dapat berbeda.",
        ] },
      ]}
    />
  );
}
