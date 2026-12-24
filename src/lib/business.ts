import { getPublicRestaurantName } from "@/lib/env";

/** Data usaha diisi pemilik lewat environment; yang kosong tampil sebagai penanda. */
function value(raw: string | undefined, label: string): string {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : `[WAJIB DIISI: ${label}]`;
}

export function getBusinessDetails() {
  return {
    name: getPublicRestaurantName(),
    legalName: value(process.env.NEXT_PUBLIC_BUSINESS_LEGAL_NAME, "nama badan/pemilik usaha"),
    address: value(process.env.NEXT_PUBLIC_BUSINESS_ADDRESS, "alamat usaha"),
    email: value(process.env.NEXT_PUBLIC_BUSINESS_EMAIL, "email kontak"),
    phone: value(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, "nomor WhatsApp"),
    hours: value(process.env.NEXT_PUBLIC_BUSINESS_HOURS, "jam operasional"),
  };
}
