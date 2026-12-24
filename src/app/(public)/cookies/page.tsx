import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kebijakan Cookie" };

export default function CookiesPage() {
  return (
    <LegalPage
      title="Kebijakan Cookie"
      sections={[
        { title: "Cookie yang dipakai", body: [
          "trolok_session: hanya dibuat saat staf login, bersifat HttpOnly, berlaku 12 jam, dan diperlukan agar staf tetap masuk. Pengunjung katalog tidak mendapat cookie ini.",
        ] },
        { title: "Penyimpanan lokal", body: [
          "Saat Anda menutup pemberitahuan cookie, pilihan itu disimpan di localStorage browser dengan kunci trolok_cookie_notice.",
        ] },
        { title: "Pelacakan", body: [
          "Tidak ada cookie analitik atau iklan. Jika kelak ditambahkan, persetujuan akan diminta lebih dahulu.",
        ] },
      ]}
    />
  );
}
