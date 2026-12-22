import { getPublicRestaurantName, getPublicWhatsappNumber } from "./env";

export function buildWhatsappReservationUrl(): string {
  const number = getPublicWhatsappNumber();
  const restaurantName = getPublicRestaurantName();
  const message = `Halo CS ${restaurantName}, saya ingin melakukan reservasi meja.\n\nNama: \nTanggal & Jam: \nJumlah Orang: \nCatatan: `;
  const encoded = encodeURIComponent(message);

  if (!number) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${number}?text=${encoded}`;
}
