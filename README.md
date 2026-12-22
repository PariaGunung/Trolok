# Nama Aplikasi (Trolok)

Aplikasi web **katalog menu publik** sekaligus **POS (Point of Sale) internal ringan** untuk restoran/kafe. Customer tidak melakukan pemesanan online; seluruh transaksi resmi wajib dicatat oleh **Cashier** dan dipantau oleh **Admin**.

## Aktor & Hak Akses

- **Customer (Publik, tanpa login):** Melihat daftar menu, harga, status ketersediaan, serta mengarah ke chat WhatsApp CS untuk reservasi.
- **Cashier (Login - role `cashier`):** Mencatat pesanan customer (tambah/kurang item, qty, catatan meja/takeaway) dan melihat riwayat singkat input order.
- **Admin (Login - role `admin`):** Memantau semua order yang diinput kasir, mencetak struk/rekap harian, serta mengubah harga dan ketersediaan item.

## Fitur MVP

- **Website Publik:** Katalog menu dengan filter kategori, indikator *Tersedia / Habis*, dan tombol reservasi ke WhatsApp CS (`wa.me`). Tidak ada keranjang belanja atau checkout mandiri.
- **Panel Cashier:** Pemilihan menu cepat, input jumlah dan catatan pesanan, serta penyimpanan order ke database.
- **Panel Admin:** Monitoring order masuk, fitur cetak struk & rekap (`@media print`), serta manajemen harga dan status menu.

## Aturan Bisnis Utama

- **Price Snapshot:** Harga item disalin ke setiap record `order_items` saat order dibuat agar perubahan harga di kemudian hari tidak mengubah histori transaksi lama.
- **Server-Side Calculation:** Total harga selalu dihitung ulang di server dari database.
- **RBAC Ketat:** Endpoint ubah harga dan rekap penuh dibatasi hanya untuk role `admin`.

## Tech Stack (Rencana)

- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Database:** PostgreSQL + Prisma / Drizzle ORM
- **Validasi:** Zod
- **Auth:** Session cookie `HttpOnly` (`cashier`, `admin`)

## Status Proyek

- [x] Spesifikasi mini (PRD Mini)
- [ ] Setup skema database & autentikasi
- [ ] Panel Cashier (input order)
- [ ] Panel Admin (monitoring, print, ubah harga)
- [ ] Website katalog publik & tombol reservasi WhatsApp
