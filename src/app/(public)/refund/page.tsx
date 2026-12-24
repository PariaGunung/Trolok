import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kebijakan Pengembalian Dana" };

export default function RefundPage() {
  return (
    <LegalPage
      title="Kebijakan Pengembalian Dana"
      sections={[
        { title: "Transaksi di kasir", body: [
          "Website tidak menerima pembayaran. Permintaan pengembalian dana untuk pesanan di tempat disampaikan kepada kasir atau melalui kontak di bawah.",
        ] },
        { title: "Ketentuan", body: [
          "[WAJIB DIISI: kondisi yang berhak atas pengembalian dana atau penggantian]",
          "[WAJIB DIISI: batas waktu pengajuan, bukti yang diperlukan, dan cara pengembalian]",
          "[WAJIB DIISI: ketentuan pembatalan reservasi dan uang muka]",
        ] },
      ]}
    />
  );
}
