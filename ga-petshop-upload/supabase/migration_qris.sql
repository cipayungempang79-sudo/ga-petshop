-- ============================================================
-- Migrasi QRIS Dummy & Upload Bukti Pembayaran (G.A Petshop)
-- Jalankan di: Supabase → SQL Editor → New Query → Run
-- ============================================================

alter table public.orders
  add column if not exists unique_code integer not null default 0,
  add column if not exists payment_method text not null default 'bayar_toko',
  add column if not exists payment_status text not null default 'belum_bayar',
  add column if not exists payment_proof_url text,
  add column if not exists payment_uploaded_at timestamptz,
  add column if not exists paid_at timestamptz;

-- Pastikan policy update orders aktif agar pelanggan bisa upload bukti pembayaran
drop policy if exists "Admin update orders" on public.orders;
drop policy if exists "Allow update orders" on public.orders;
create policy "Allow update orders" on public.orders
  for update using (true) with check (true);
