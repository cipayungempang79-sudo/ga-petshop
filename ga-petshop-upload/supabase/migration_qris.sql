-- ============================================================
-- Migrasi QRIS Dummy, Waktu Transaksi & Storage Bukti Bayar
-- Jalankan di: Supabase → SQL Editor → New Query → Run
-- ============================================================

-- 1. Tambah kolom QRIS & timestamp pada tabel orders
alter table public.orders
  add column if not exists unique_code integer not null default 0,
  add column if not exists payment_method text not null default 'bayar_toko',
  add column if not exists payment_status text not null default 'belum_bayar',
  add column if not exists payment_proof_url text,
  add column if not exists payment_uploaded_at timestamptz,
  add column if not exists paid_at timestamptz;

drop policy if exists "Admin update orders" on public.orders;
drop policy if exists "Allow update orders" on public.orders;
create policy "Allow update orders" on public.orders
  for update using (true) with check (true);

-- 2. Buat bucket Storage gratis 'payment-proofs' untuk menyimpan gambar ringan
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do nothing;

-- 3. Policy Storage: izinkan upload & lihat bukti pembayaran
drop policy if exists "Public read payment proofs" on storage.objects;
create policy "Public read payment proofs" on storage.objects
  for select using (bucket_id = 'payment-proofs');

drop policy if exists "Allow upload payment proofs" on storage.objects;
create policy "Allow upload payment proofs" on storage.objects
  for insert with check (bucket_id = 'payment-proofs');
