# Panduan Deploy Gratis — G.A Petshop (Next.js PWA + Supabase)

Semua layanan di bawah ini memiliki **Free Tier permanen** dengan HTTPS otomatis sehingga PWA bisa langsung di-install di HP Android/iOS maupun desktop.

## 1. Setup Backend Gratis di Supabase
1. Buka [https://supabase.com](https://supabase.com) → daftar gratis (bisa pakai GitHub).
2. Klik **New Project**, beri nama `ga-petshop`, pilih region terdekat (**Singapore / ap-southeast-1**).
3. Setelah project siap, buka menu **SQL Editor** → **New Query**.
4. Salin seluruh isi file `supabase/schema.sql`, tempel, lalu klik **Run**.
   - Semua tabel (`profiles`, `pets`, `services`, `hotel_rooms`, `products`, `bookings`, `hotel_daily_logs`, `health_records`, `orders`), RLS, dan data awal otomatis dibuat.
5. Buka **Project Settings → API**, lalu salin:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Upload Kode ke GitHub
1. Buat repository baru gratis di [https://github.com](https://github.com), misalnya `ga-petshop`.
2. Upload/push seluruh isi folder proyek ini (kecuali `node_modules` dan `.next`).

## 3. Hosting & Domain Gratis di Vercel
1. Buka [https://vercel.com](https://vercel.com) → daftar/login dengan GitHub.
2. Klik **Add New → Project** → pilih repo `ga-petshop`.
3. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL Supabase Anda
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key Supabase Anda
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = nomor WA toko (contoh: `6281234567890`)
4. Klik **Deploy**.
5. Dalam ±1–2 menit, website langsung live dengan **domain & SSL gratis**:
   - Contoh: `https://ga-petshop.vercel.app`
   - Anda bisa ubah nama subdomain gratis di **Settings → Domains** selama masih tersedia.

## 4. Alternatif Hosting & Domain Gratis Lain
- **Cloudflare Pages** (`*.pages.dev`): bandwidth gratis tanpa batas ketat, cepat di Indonesia.
- **Netlify** (`*.netlify.app`): mudah dihubungkan ke GitHub, SSL gratis otomatis.
- **Custom Domain Gratis (opsional)**: daftar subdomain komunitas seperti `is-a.dev` (khusus developer) atau beli domain `.my.id` / `.web.id` jika ingin alamat sendiri (sangat terjangkau, lalu arahkan DNS ke Vercel gratis).

## 5. Cara Install PWA di HP
1. Buka alamat `https://ga-petshop.vercel.app` di **Chrome (Android)** atau **Safari (iOS)**.
2. Klik banner **"Install G.A Petshop"** atau menu **Tambahkan ke Layar Utama (Add to Home Screen)**.
3. Aplikasi akan muncul sebagai ikon di layar HP dan berjalan full-screen seperti aplikasi native.
