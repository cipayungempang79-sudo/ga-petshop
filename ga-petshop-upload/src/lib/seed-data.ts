import type {
  Booking,
  HealthRecord,
  HotelDailyLog,
  HotelRoom,
  Pet,
  Product,
  ServicePackage,
  ShopOrder,
} from "./types";

export const SEED_SERVICES: ServicePackage[] = [
  {
    id: "srv-g1",
    category: "grooming",
    name: "Basic Bath & Dry",
    description:
      "Mandi bersih dengan sampo lembut sesuai jenis bulu, pengeringan hangat, dan parfum aman.",
    base_price: 55000,
    home_service_fee: 25000,
    duration_minutes: 45,
    supports_all_species: true,
  },
  {
    id: "srv-g2",
    category: "grooming",
    name: "Full Grooming Komplit",
    description:
      "Mandi, potong kuku, bersihkan telinga, rapikan bulu area sensitif, dan sisir anti-kusut.",
    base_price: 95000,
    home_service_fee: 25000,
    duration_minutes: 75,
    supports_all_species: true,
  },
  {
    id: "srv-g3",
    category: "grooming",
    name: "Treatment Kutu & Jamur",
    description:
      "Mandi medicated khusus untuk mengatasi kutu, jamur, dan gatal kulit dengan aman.",
    base_price: 115000,
    home_service_fee: 25000,
    duration_minutes: 90,
    supports_all_species: true,
  },
  {
    id: "srv-g4",
    category: "grooming",
    name: "Exotic & Small Pet Care",
    description:
      "Perawatan lembut khusus sugar glider, musang/ferret, kelinci, hamster, dan hewan eksotis.",
    base_price: 70000,
    home_service_fee: 30000,
    duration_minutes: 50,
    supports_all_species: true,
  },
  {
    id: "srv-k1",
    category: "kesehatan",
    name: "Pemeriksaan Kesehatan Umum",
    description:
      "Cek suhu, berat badan, detak jantung, telinga, mata, gigi, dan konsultasi menyeluruh.",
    base_price: 65000,
    home_service_fee: 40000,
    duration_minutes: 30,
    supports_all_species: true,
  },
  {
    id: "srv-k2",
    category: "kesehatan",
    name: "Paket Vaksinasi Rutin",
    description:
      "Konsultasi pra-vaksin + suntik vaksin inti (F3/F4/DHPP/Rabies) + kartu vaksin resmi.",
    base_price: 175000,
    home_service_fee: 45000,
    duration_minutes: 30,
    supports_all_species: true,
  },
  {
    id: "srv-k3",
    category: "kesehatan",
    name: "Obat Cacing & Tetes Kutu",
    description:
      "Pemberian obat cacing & anti-parasit dosis tepat sesuai berat badan hewan.",
    base_price: 50000,
    home_service_fee: 35000,
    duration_minutes: 20,
    supports_all_species: true,
  },
  {
    id: "srv-k4",
    category: "kesehatan",
    name: "Home Visit Pemeriksaan",
    description:
      "Dokter/paramedis datang langsung ke rumah untuk pemeriksaan tanpa membuat hewan stres.",
    base_price: 120000,
    home_service_fee: 0,
    duration_minutes: 45,
    supports_all_species: true,
  },
];

export const SEED_HOTEL_ROOMS: HotelRoom[] = [
  {
    id: "rm-1",
    name: "Standard Cat Suite",
    tier: "standard",
    species_label: "Kucing",
    price_per_night: 55000,
    capacity: 1,
    facilities: [
      "AC 24 Jam",
      "Litter box dibersihkan 2x/hari",
      "Update foto harian",
      "Air minum segar",
    ],
    available_units: 6,
  },
  {
    id: "rm-2",
    name: "VIP Cat Condo",
    tier: "vip",
    species_label: "Kucing (1-2 ekor)",
    price_per_night: 95000,
    capacity: 2,
    facilities: [
      "Kamar kaca luas 2 tingkat",
      "Mainan & scratching post",
      "Update video 2x/hari",
      "Playtime 1 jam",
    ],
    available_units: 3,
  },
  {
    id: "rm-3",
    name: "Cozy Dog Room",
    tier: "suite",
    species_label: "Anjing Kecil–Sedang",
    price_per_night: 110000,
    capacity: 1,
    facilities: [
      "Ruangan ber-AC bersih",
      "Jalan santai 2x sehari",
      "Laporan makan & mood",
      "Alas tidur empuk",
    ],
    available_units: 4,
  },
  {
    id: "rm-4",
    name: "Exotic Safe Villa",
    tier: "exotic",
    species_label: "Sugar Glider, Musang, Kelinci, Hamster",
    price_per_night: 45000,
    capacity: 1,
    facilities: [
      "Kandang aman berventilasi",
      "Pakan sesuai jadwal pemilik",
      "Suhu ruangan terjaga",
      "Laporan harian WA",
    ],
    available_units: 5,
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: "prd-1",
    name: "Royal Choice Cat Food Salmon 1kg",
    category: "makanan",
    species_tag: "Kucing",
    price: 68000,
    stock: 24,
    unit: "pack",
    description:
      "Nutrisi seimbang tinggi omega-3 untuk bulu lembut dan pencernaan sehat.",
    image_emoji: "🐟",
  },
  {
    id: "prd-2",
    name: "Doggy Prime Beef & Rice 1.5kg",
    category: "makanan",
    species_tag: "Anjing",
    price: 92000,
    stock: 18,
    unit: "pack",
    description:
      "Pakan anjing dengan protein daging sapi asli untuk energi harian.",
    image_emoji: "🦴",
  },
  {
    id: "prd-3",
    name: "Sugar Glider HPW Mix 250g",
    category: "eksotis",
    species_tag: "Sugar Glider",
    price: 55000,
    stock: 15,
    unit: "pouch",
    description:
      "Formula nutrisi lengkap kaya kalsium untuk sugar glider aktif.",
    image_emoji: "🐿️",
  },
  {
    id: "prd-4",
    name: "Ferret & Musang Vita Pellet 500g",
    category: "eksotis",
    species_tag: "Musang / Ferret",
    price: 62000,
    stock: 12,
    unit: "pack",
    description:
      "Pelet tinggi protein hewani khusus musang dan ferret kesayangan.",
    image_emoji: "🦦",
  },
  {
    id: "prd-5",
    name: "Multivitamin Imun Plus 60ml",
    category: "vitamin",
    species_tag: "Semua Hewan",
    price: 48000,
    stock: 30,
    unit: "botol",
    description:
      "Menjaga daya tahan tubuh, nafsu makan, dan kesehatan bulu segala jenis hewan.",
    image_emoji: "💊",
  },
  {
    id: "prd-6",
    name: "Sampo Gentle Aloe All-Pet 250ml",
    category: "grooming",
    species_tag: "Semua Hewan",
    price: 42000,
    stock: 22,
    unit: "botol",
    description:
      "Sampo pH seimbang tanpa paraben, aman untuk kucing, anjing, dan hewan kecil.",
    image_emoji: "🧴",
  },
  {
    id: "prd-7",
    name: "Sisir Slicker & Gunting Kuku Set",
    category: "grooming",
    species_tag: "Kucing & Anjing",
    price: 65000,
    stock: 16,
    unit: "set",
    description:
      "Paket grooming mandiri di rumah lengkap dengan pengaman ujung gunting.",
    image_emoji: "✂️",
  },
  {
    id: "prd-8",
    name: "Carrier Travel Portable Breathable",
    category: "aksesoris",
    species_tag: "Semua Hewan",
    price: 145000,
    stock: 9,
    unit: "unit",
    description:
      "Tas/kandang travel ringan berventilasi penuh untuk kunjungan dokter & hotel.",
    image_emoji: "🧳",
  },
];

export const SEED_PETS: Pet[] = [
  {
    id: "pet-1",
    name: "Mochi",
    species: "kucing",
    breed: "British Shorthair",
    age_months: 14,
    weight_kg: 4.1,
    gender: "betina",
    notes: "Sangat manja, sensitif suara hair dryer terlalu kencang.",
    next_vaccine_date: "2027-02-15",
  },
  {
    id: "pet-2",
    name: "Milo",
    species: "sugar_glider",
    breed: "Classic Grey",
    age_months: 9,
    weight_kg: 0.12,
    gender: "jantan",
    notes: "Suka buah apel & HPW malam hari.",
  },
];

export const SEED_BOOKINGS: Booking[] = [
  {
    id: "bk-101",
    customer_name: "Rina Wulandari",
    customer_phone: "081298765432",
    booking_type: "grooming",
    service_mode: "panggilan",
    pet_name: "Mochi",
    pet_species: "kucing",
    package_name: "Full Grooming Komplit",
    scheduled_date: "2026-12-24",
    scheduled_time: "10:00",
    address: "Jl. Melati No. 12, Bekasi",
    notes: "Tolong kabari 15 menit sebelum sampai.",
    total_price: 120000,
    status: "dikonfirmasi",
    created_at: "2026-12-22T10:15:00Z",
  },
  {
    id: "bk-102",
    customer_name: "Budi Santoso",
    customer_phone: "081345678901",
    booking_type: "hotel",
    service_mode: "toko",
    pet_name: "Bruno",
    pet_species: "anjing",
    package_name: "Cozy Dog Room",
    scheduled_date: "2026-12-25",
    scheduled_time: "09:00",
    check_out_date: "2026-12-28",
    address: "Diantar ke toko",
    notes: "Bawa selimut favorit sendiri.",
    total_price: 330000,
    status: "diproses",
    created_at: "2026-12-21T14:30:00Z",
  },
];

export const SEED_HOTEL_LOGS: HotelDailyLog[] = [
  {
    id: "log-1",
    booking_id: "bk-102",
    pet_name: "Bruno",
    log_date: "2026-12-22",
    appetite: "Lahap (habis 100%)",
    mood: "Ceria & Aktif",
    activity_note: "Sudah jalan santai pagi 20 menit, minum cukup, pup normal.",
  },
  {
    id: "log-2",
    pet_name: "Milo",
    log_date: "2026-12-22",
    appetite: "Lahap",
    mood: "Tenang & Nyaman",
    activity_note: "Makan HPW & potongan buah segar, suhu ruangan stabil 24°C.",
  },
];

export const SEED_HEALTH_RECORDS: HealthRecord[] = [
  {
    id: "hr-1",
    pet_name: "Mochi",
    species: "kucing",
    visit_date: "2026-11-10",
    diagnosis: "Kondisi sehat, vaksin F3 booster",
    treatment: "Vaksin F3 + vitamin imun",
    next_control_date: "2027-02-15",
    vet_name: "Drh. Tim G.A Petshop",
  },
];

export const SEED_ORDERS: ShopOrder[] = [];
