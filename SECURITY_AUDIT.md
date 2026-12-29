# Laporan Audit Keamanan, Privasi & Kepatuhan — Trolok

Dokumen ini mencatat kondisi keamanan dan kepatuhan aktual aplikasi **Trolok** berdasarkan kode di repositori ini. Tidak ada klaim hukum, alamat usaha, atau lisensi gambar yang dikarang — seluruh item berlabel **`[WAJIB TINDAKAN MANUAL]`** harus diverifikasi atau dilengkapi oleh pemilik restoran.

---

## 1. Audit Environment, Secret & Git

| Pemeriksaan | Status | Catatan |
|---|---|---|
| `.env` & `.env.local` di `.gitignore` | **Aman** | Terverifikasi diabaikan oleh `.gitignore`; hanya `.env.example` yang di-commit. |
| Validasi env server (`src/lib/env.ts`) | **Aman** | Memvalidasi `DATABASE_URL` (`postgres://` / `postgresql://`) dan `SESSION_SECRET` (min. 32 karakter, menolak nilai placeholder `.env.example`). |
| Secret di kode client (`NEXT_PUBLIC_*`) | **Aman** | Hanya `NEXT_PUBLIC_RESTAURANT_NAME` dan `NEXT_PUBLIC_WHATSAPP_NUMBER`. Tidak ada API key/secret di client. |
| Password seed hardcoded | **Diperbaiki sebelumnya** | `prisma/seed.ts` mewajibkan `SEED_ADMIN_PASSWORD` dan `SEED_CASHIER_PASSWORD` dari environment. |
| Pemindaian riwayat Git | **Aman** | Tidak ditemukan private key, token API, atau password asli pada `git log`. Hanya placeholder `CHANGE_ME` di `.env.example`. |
| File sensitif di `public/` | **Aman** | Folder `public/` hanya berisi 7 gambar menu `.jpg`. Tidak ada `.sql`, `.bak`, `.pem`, `.key`, atau `.env`. |

---

## 2. Audit Autentikasi, RBAC, API & Database

| Pemeriksaan | Implementasi Saat Ini |
|---|---|
| Password hashing | `bcryptjs` dengan cost `12` (`src/modules/auth/password.ts`). |
| Session Cookie | JWT HS256 (`jose`) disimpan dalam cookie `HttpOnly`, `SameSite=Lax`, `Secure` (otomatis pada HTTPS), masa berlaku 12 jam. |
| Verifikasi Sesi Aktif | Setiap request memverifikasi tanda tangan token **dan** mengecek ulang `users.isActive` serta `users.role` langsung di PostgreSQL. |
| Proteksi Admin & Cashier | `requireRole(["admin"])` pada seluruh `/api/admin/**` dan halaman `/admin/**` (akun `cashier` ditolak HTTP `403`). `/cashier` & `/api/cashier/**` mengizinkan `["cashier", "admin"]` (backup kasir). |
| Price Snapshot & Server Calculation | `createOrderSchema` memakai `.strict()` sehingga manipulasi `totalAmount`/`price` ditolak `400`; harga & nama disalin ke `order_items.*_snapshot` di dalam transaksi dengan row lock `FOR SHARE`. |
| Idempotency Order | `orders.idempotency_key` (`UNIQUE`) mencegah order ganda akibat double-click/retry jaringan. |
| Keamanan Database | Relasi FK `ON DELETE RESTRICT` pada histori menu/order, serta `CHECK` constraint (`price >= 0`, `total_amount >= 0`, `qty > 0`, `line_total = qty * unit_price_snapshot`). Prisma hanya log `["error"]` di production. |
| Sanitasi Input & XSS | Validasi Zod ketat di seluruh endpoint, penolakan karakter kontrol tersembunyi, batas ukuran JSON 64 KB (`8 KB` untuk login), dan tidak ada penggunaan `dangerouslySetInnerHTML`, `innerHTML`, atau `eval`. Validasi `imageUrl` hanya menerima path lokal `/...` (bukan `//`) atau `https://`. |
| Rate Limiting | Limiter in-memory pada `/api/auth/login` (10 percobaan / 5 menit per IP+username), `/api/cashier/orders` (60/menit/user), mutasi `/api/admin/**` (60/menit/user), dan `/api/public/menu` (120/menit/IP) dengan header `Retry-After`. |
| CORS & CSRF | Same-origin ketat (tanpa `Access-Control-Allow-Origin: *`), pemeriksaan `Origin` vs `Host` dan `Sec-Fetch-Site: cross-site` pada seluruh endpoint mutasi. |
| Security Headers & Debug Mode | `next.config.ts` menonaktifkan `poweredByHeader` & `productionBrowserSourceMaps`, menambahkan `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, `X-DNS-Prefetch-Control`, `Cache-Control: no-store` untuk API internal, dan `X-Robots-Tag: noindex, nofollow` untuk `/login`, `/cashier`, dan `/admin/**`. |

---

## 3. Audit SDK Pihak Ketiga & Dependency

### SDK Pihak Ketiga
- **Tidak ada** Google Analytics, Meta Pixel, Sentry, Hotjar, iklan, maupun SDK pelacak pihak ketiga di aplikasi ini.
- Font (`Plus Jakarta Sans`, `Fraunces`) dimuat melalui `next/font/google` (di-bundle saat build Next.js).
- Satu-satunya tautan eksternal adalah tombol reservasi WhatsApp (`https://wa.me/...`).

### Dependency (`package.json`)
Semua dependency runtime terpakai (`@prisma/client`, `bcryptjs`, `jose`, `lucide-react`, `next`, `react`, `react-dom` sebagai peer wajib Next/React, `zod`). Tidak ada package tidak terpakai yang dihapus.

### Temuan `npm audit` (5 High, 0 Critical — Belum Di-upgrade Otomatis)
| Package | Severity | Penyebab / Catatan | Rekomendasi |
|---|---|---|---|
| `prisma`, `@prisma/config`, `deepmerge-ts`, `effect` | High (CLI/dev tooling) | Advisories di tooling Prisma v6; perbaikan `npm audit fix --force` menyarankan **semver major** `prisma@8.0.1` | **[WAJIB TINDAKAN MANUAL]** Rencanakan migrasi Prisma major secara terpisah di branch uji karena ada breaking change konfigurasi/client. |
| `zod` (`^3.25.76`) | High | *Zod can exhaust memory while validating oversized constrained collections*; perbaikan menyarankan **semver major** `zod@4.6.7` | **Dimitigasi sementara** dengan batas ukuran body JSON `64 KB` (dan `8 KB` untuk login) di `parseJsonBody()`. **[WAJIB TINDAKAN MANUAL]** Jadwalkan migrasi terkontrol ke Zod v4 bila seluruh skema & pesan error sudah diuji. |

---

## 4. Audit Lisensi Gambar (`public/images/`)

File berikut **bukan foto stok berlisensi** — seluruhnya dihasilkan oleh alat pembuat gambar AI selama pengembangan iterasi awal:
- `public/images/ayam-bakar-madu.jpg`
- `public/images/es-kopi-susu.jpg`
- `public/images/es-teh-leci.jpg`
- `public/images/mie-tek-tek.jpg`
- `public/images/nasi-goreng-trolok.jpg`
- `public/images/pisang-goreng-keju.jpg`
- `public/images/tahu-lada-garam.jpg`

**`[WAJIB TINDAKAN MANUAL]`**: Ganti dengan foto asli masakan restoran sendiri atau foto stok berlisensi komersial resmi, dan simpan bukti lisensi di arsip internal pemilik usaha.

---

## 5. Checklist Kepatuhan & Production (Tindakan Manual Pemilik)

- [ ] Lengkapi seluruh penanda `[WAJIB DIISI PEMILIK RESTO]` di `/privacy`, `/terms`, `/refund-policy`, dan footer `/` (nama badan hukum, alamat lengkap, email resmi, nomor WA resmi, pajak PB1/biaya layanan, kebijakan refund, dan batas usia).
- [ ] Tinjau draf halaman legal bersama konsultan hukum setempat sebelum peluncuran komersial.
- [ ] Ganti `SESSION_SECRET`, password akun `admin` & `kasir1`, dan password PostgreSQL dengan nilai acak kuat khusus production (jangan pakai kredensial lokal dev).
- [ ] Aktifkan **HTTPS / TLS** dan header `Strict-Transport-Security` (HSTS) di reverse proxy (Nginx/Caddy/Cloudflare) saat deploy production.
- [ ] Gunakan user PostgreSQL dengan *least privilege*, aktifkan koneksi TLS ke DB, dan jadwalkan backup harian otomatis.
- [ ] Jika menjalankan aplikasi lebih dari 1 instance server, ganti limiter in-memory di `src/lib/rate-limit.ts` dengan rate limiter terpusat (mis. Redis / edge proxy).
- [ ] Verifikasi ulang lisensi atau ganti 7 file gambar di `public/images/`.
