export type SpeciesKey =
  | "kucing"
  | "anjing"
  | "sugar_glider"
  | "musang_ferret"
  | "kelinci_hamster"
  | "burung_eksotis"
  | "lainnya";

export interface Pet {
  id: string;
  name: string;
  species: SpeciesKey;
  breed: string;
  age_months: number;
  weight_kg: number;
  gender: "jantan" | "betina";
  notes: string;
  next_vaccine_date?: string;
}

export interface ServicePackage {
  id: string;
  category: "grooming" | "kesehatan";
  name: string;
  description: string;
  base_price: number;
  home_service_fee: number;
  duration_minutes: number;
  supports_all_species: boolean;
}

export interface HotelRoom {
  id: string;
  name: string;
  tier: "standard" | "vip" | "suite" | "exotic";
  species_label: string;
  price_per_night: number;
  capacity: number;
  facilities: string[];
  available_units: number;
}

export interface Product {
  id: string;
  name: string;
  category: "makanan" | "vitamin" | "grooming" | "aksesoris" | "eksotis";
  species_tag: string;
  price: number;
  stock: number;
  unit: string;
  description: string;
  image_emoji: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type BookingStatus =
  | "menunggu"
  | "dikonfirmasi"
  | "diproses"
  | "selesai"
  | "dibatalkan";

export interface Booking {
  id: string;
  customer_name: string;
  customer_phone: string;
  booking_type: "grooming" | "hotel" | "kesehatan";
  service_mode: "toko" | "panggilan";
  pet_name: string;
  pet_species: SpeciesKey;
  package_name: string;
  scheduled_date: string;
  scheduled_time: string;
  check_out_date?: string;
  address: string;
  symptom_level?: "ringan" | "sedang" | "darurat";
  notes: string;
  total_price: number;
  status: BookingStatus;
  created_at: string;
}

export interface HotelDailyLog {
  id: string;
  booking_id?: string;
  pet_name: string;
  log_date: string;
  appetite: string;
  mood: string;
  activity_note: string;
}

export interface HealthRecord {
  id: string;
  pet_name: string;
  species: SpeciesKey;
  visit_date: string;
  diagnosis: string;
  treatment: string;
  next_control_date?: string;
  vet_name: string;
}

export interface ShopOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_method: "ambil_toko" | "kirim_kurir";
  address: string;
  total_amount: number;
  unique_code?: number;
  payment_method?: "qris" | "bayar_toko";
  payment_status?: "belum_bayar" | "menunggu_verifikasi" | "lunas";
  payment_proof_url?: string | null;
  payment_uploaded_at?: string | null;
  paid_at?: string | null;
  status: "menunggu" | "dikonfirmasi" | "dikirim" | "selesai" | "dibatalkan";
  items_json: { name: string; price: number; quantity: number }[];
  created_at: string;
}
