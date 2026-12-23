-- ============================================================
-- G.A PETSHOP — Supabase PostgreSQL Schema, RLS & Seed Data
-- Layanan: Pet Shop, Pet Hotel, Grooming & Panggilan,
--          Segala Jenis Hewan, Pemeriksaan Kesehatan
-- ============================================================

-- Aktifkan ekstensi UUID
create extension if not exists "pgcrypto";

-- 1. PROFILES (terhubung ke auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin', 'vet', 'groomer')),
  created_at timestamptz not null default now()
);

-- Trigger otomatis buat profile saat user baru mendaftar
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. PETS (Data hewan peliharaan — segala jenis hewan)
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  species text not null check (species in ('kucing', 'anjing', 'sugar_glider', 'musang_ferret', 'kelinci_hamster', 'burung_eksotis', 'lainnya')),
  breed text not null default '',
  age_months integer not null default 12,
  weight_kg numeric(5,2) not null default 1.0,
  gender text not null default 'jantan' check (gender in ('jantan', 'betina')),
  notes text not null default '',
  next_vaccine_date date,
  created_at timestamptz not null default now()
);

-- 3. SERVICES (Katalog layanan Grooming, Panggilan, & Kesehatan)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('grooming', 'kesehatan')),
  name text not null,
  description text not null,
  base_price integer not null,
  home_service_fee integer not null default 25000,
  duration_minutes integer not null default 60,
  is_active boolean not null default true,
  supports_all_species boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. HOTEL ROOMS (Kamar Pet Hotel)
create table if not exists public.hotel_rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier text not null check (tier in ('standard', 'vip', 'suite', 'exotic')),
  species_label text not null,
  price_per_night integer not null,
  capacity integer not null default 1,
  facilities text[] not null default '{}',
  available_units integer not null default 3,
  is_active boolean not null default true
);

-- 5. PRODUCTS (Katalog Pet Shop)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('makanan', 'vitamin', 'grooming', 'aksesoris', 'eksotis')),
  species_tag text not null default 'Semua Hewan',
  price integer not null,
  stock integer not null default 10,
  unit text not null default 'pcs',
  description text not null default '',
  image_emoji text not null default '🐾',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. BOOKINGS (Grooming, Grooming Panggilan, Pet Hotel, Pemeriksaan Kesehatan)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  booking_type text not null check (booking_type in ('grooming', 'hotel', 'kesehatan')),
  service_mode text not null default 'toko' check (service_mode in ('toko', 'panggilan')),
  pet_name text not null,
  pet_species text not null,
  package_name text not null,
  scheduled_date date not null,
  scheduled_time text not null default '10:00',
  check_out_date date,
  address text not null default '',
  symptom_level text check (symptom_level in ('ringan', 'sedang', 'darurat')),
  notes text not null default '',
  total_price integer not null default 0,
  status text not null default 'menunggu' check (status in ('menunggu', 'dikonfirmasi', 'diproses', 'selesai', 'dibatalkan')),
  created_at timestamptz not null default now()
);

-- 7. HOTEL DAILY LOGS (Laporan harian hewan di Pet Hotel)
create table if not exists public.hotel_daily_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade,
  pet_name text not null,
  log_date date not null default current_date,
  appetite text not null default 'Lahap',
  mood text not null default 'Ceria & Aktif',
  activity_note text not null default '',
  created_at timestamptz not null default now()
);

-- 8. HEALTH RECORDS (Rekam medis pemeriksaan kesehatan)
create table if not exists public.health_records (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid references public.pets(id) on delete set null,
  pet_name text not null,
  species text not null,
  visit_date date not null default current_date,
  diagnosis text not null,
  treatment text not null,
  next_control_date date,
  vet_name text not null default 'Drh. Tim G.A Petshop',
  created_at timestamptz not null default now()
);

-- 9. ORDERS (Pesanan Pet Shop)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  delivery_method text not null default 'ambil_toko' check (delivery_method in ('ambil_toko', 'kirim_kurir')),
  address text not null default '',
  total_amount integer not null,
  status text not null default 'menunggu' check (status in ('menunggu', 'dikonfirmasi', 'dikirim', 'selesai', 'dibatalkan')),
  items_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.services enable row level security;
alter table public.hotel_rooms enable row level security;
alter table public.products enable row level security;
alter table public.bookings enable row level security;
alter table public.hotel_daily_logs enable row level security;
alter table public.health_records enable row level security;
alter table public.orders enable row level security;

-- Katalog publik dapat dibaca semua orang
create policy "Public read services" on public.services for select using (true);
create policy "Public read hotel_rooms" on public.hotel_rooms for select using (true);
create policy "Public read products" on public.products for select using (true);

-- Profiles: user mengelola profil sendiri
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Pets: user mengelola hewan miliknya
create policy "Users manage own pets" on public.pets
  for all using (auth.uid() = owner_id or owner_id is null)
  with check (auth.uid() = owner_id or owner_id is null);

-- Bookings: pelanggan bisa membuat & melihat booking
create policy "Anyone can insert bookings" on public.bookings for insert with check (true);
create policy "Read own or guest bookings" on public.bookings for select using (true);
create policy "Admin update bookings" on public.bookings for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'vet', 'groomer'))
);

-- Hotel daily logs & health records: baca publik/pemilik, tulis staf
create policy "Public read hotel logs" on public.hotel_daily_logs for select using (true);
create policy "Staff write hotel logs" on public.hotel_daily_logs for insert with check (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'vet', 'groomer'))
);

create policy "Public read health records" on public.health_records for select using (true);
create policy "Staff write health records" on public.health_records for insert with check (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'vet'))
);

-- Orders: pelanggan bisa membuat & membaca pesanan
create policy "Anyone can insert orders" on public.orders for insert with check (true);
create policy "Read orders" on public.orders for select using (true);
create policy "Admin update orders" on public.orders for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- ============================================================
-- SEED DATA AWAL G.A PETSHOP
-- ============================================================
insert into public.services (category, name, description, base_price, home_service_fee, duration_minutes) values
  ('grooming', 'Basic Bath & Dry', 'Mandi bersih dengan sampo lembut sesuai jenis bulu, pengeringan hangat, dan parfum aman.', 55000, 25000, 45),
  ('grooming', 'Full Grooming Komplit', 'Mandi, potong kuku, bersihkan telinga, rapikan bulu area sensitif, dan sisir anti-kusut.', 95000, 25000, 75),
  ('grooming', 'Treatment Kutu & Jamur', 'Mandi medicated khusus untuk mengatasi kutu, jamur, dan gatal-gatal kulit dengan aman.', 115000, 25000, 90),
  ('grooming', 'Exotic & Small Pet Care', 'Perawatan lembut khusus sugar glider, musang/ferret, kelinci, hamster, dan hewan eksotis.', 70000, 30000, 50),
  ('kesehatan', 'Pemeriksaan Kesehatan Umum', 'Cek suhu, berat badan, detak jantung, telinga, mata, gigi, dan konsultasi menyeluruh.', 65000, 40000, 30),
  ('kesehatan', 'Paket Vaksinasi Rutin', 'Konsultasi pra-vaksin + suntik vaksin inti (F3/F4/DHPP/Rabies) + kartu vaksin resmi.', 175000, 45000, 30),
  ('kesehatan', 'Obat Cacing & Tetes Kutu', 'Pemberian obat cacing & anti-parasit dosis tepat sesuai berat badan hewan.', 50000, 35000, 20),
  ('kesehatan', 'Home Visit Pemeriksaan', 'Dokter/paramedis datang langsung ke rumah untuk pemeriksaan tanpa membuat hewan stres.', 120000, 0, 45);

insert into public.hotel_rooms (name, tier, species_label, price_per_night, capacity, facilities, available_units) values
  ('Standard Cat Suite', 'standard', 'Kucing', 55000, 1, array['AC 24 Jam', 'Litter box dibersihkan 2x/hari', 'Update foto harian', 'Air minum segar'], 6),
  ('VIP Cat Condo', 'vip', 'Kucing (1-2 ekor)', 95000, 2, array['Kamar kaca luas 2 tingkat', 'Mainan & scratching post', 'Update video 2x/hari', 'Playtime 1 jam'], 3),
  ('Cozy Dog Room', 'suite', 'Anjing Kecil–Sedang', 110000, 1, array['Ruangan ber-AC bersih', 'Jalan santai 2x sehari', 'Laporan makan & mood', 'Alas tidur empuk'], 4),
  ('Exotic Safe Villa', 'exotic', 'Sugar Glider, Musang, Kelinci, Hamster', 45000, 1, array['Kandang aman berventilasi', 'Pakan sesuai jadwal pemilik', 'Suhu ruangan terjaga', 'Laporan harian WA'], 5);

insert into public.products (name, category, species_tag, price, stock, unit, description, image_emoji) values
  ('Royal Choice Cat Food Salmon 1kg', 'makanan', 'Kucing', 68000, 24, 'pack', 'Nutrisi seimbang tinggi omega-3 untuk bulu lembut dan pencernaan sehat.', '🐟'),
  ('Doggy Prime Beef & Rice 1.5kg', 'makanan', 'Anjing', 92000, 18, 'pack', 'Pakan anjing dengan protein daging sapi asli untuk energi harian.', '🦴'),
  ('Sugar Glider HPW Mix 250g', 'eksotis', 'Sugar Glider', 55000, 15, 'pouch', 'Formula nutrisi lengkap kaya kalsium untuk sugar glider aktif.', '🐿️'),
  ('Ferret & Musang Vita Pellet 500g', 'eksotis', 'Musang / Ferret', 62000, 12, 'pack', 'Pelet tinggi protein hewani khusus musang dan ferret kesayangan.', '🦦'),
  ('Multivitamin Imun Plus 60ml', 'vitamin', 'Semua Hewan', 48000, 30, 'botol', 'Menjaga daya tahan tubuh, nafsu makan, dan kesehatan bulu segala jenis hewan.', '💊'),
  ('Sampo Gentle Aloe All-Pet 250ml', 'grooming', 'Semua Hewan', 42000, 22, 'botol', 'Sampo pH seimbang tanpa paraben, aman untuk kucing, anjing, dan hewan kecil.', '🧴'),
  ('Sisir Slicker & Gunting Kuku Set', 'grooming', 'Kucing & Anjing', 65000, 16, 'set', 'Paket grooming mandiri di rumah lengkap dengan pengaman ujung gunting.', '✂️'),
  ('Carrier Travel Portable Breathable', 'aksesoris', 'Semua Hewan', 145000, 9, 'unit', 'Tas/kandang travel ringan berventilasi penuh untuk kunjungan dokter & hotel.', '🧳');
