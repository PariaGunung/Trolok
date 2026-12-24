import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { getPublicRestaurantName } from "@/lib/env";
import { CookieNotice } from "@/components/legal/CookieNotice";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const restaurantName = getPublicRestaurantName();

export const metadata: Metadata = {
  title: `${restaurantName} — Katalog Menu & POS Internal`,
  description: `Lihat daftar menu terbaru, harga, dan ketersediaan di ${restaurantName}. Pemesanan resmi dicatat melalui kasir; reservasi meja melalui WhatsApp CS.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${fraunces.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#f9ebe5] selection:text-[#943b1f]">
        <a href="#konten-utama" className="skip-link no-print">
          Lewati ke konten utama
        </a>
        {children}
        <CookieNotice />
      </body>
    </html>
  );
}
