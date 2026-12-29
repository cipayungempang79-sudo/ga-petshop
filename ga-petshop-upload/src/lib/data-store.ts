"use client";

import { createClient, isSupabaseConfigured } from "./supabase/client";
import {
  SEED_BOOKINGS,
  SEED_HEALTH_RECORDS,
  SEED_HOTEL_LOGS,
  SEED_HOTEL_ROOMS,
  SEED_ORDERS,
  SEED_PETS,
  SEED_PRODUCTS,
  SEED_SERVICES,
} from "./seed-data";
import type {
  Booking,
  BookingStatus,
  HealthRecord,
  HotelDailyLog,
  HotelRoom,
  Pet,
  Product,
  ServicePackage,
  ShopOrder,
} from "./types";

const STORAGE_KEYS = {
  pets: "ga_petshop_pets_v1",
  bookings: "ga_petshop_bookings_v1",
  logs: "ga_petshop_hotel_logs_v1",
  health: "ga_petshop_health_v1",
  orders: "ga_petshop_orders_v1",
};

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

export async function getServices(category?: "grooming" | "kesehatan"): Promise<ServicePackage[]> {
  const sb = createClient();
  if (sb) {
    let query = sb.from("services").select("*").eq("is_active", true);
    if (category) query = query.eq("category", category);
    const { data, error } = await query;
    if (!error && data && data.length > 0) return data as ServicePackage[];
  }
  return category ? SEED_SERVICES.filter((s) => s.category === category) : SEED_SERVICES;
}

export async function getHotelRooms(): Promise<HotelRoom[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb.from("hotel_rooms").select("*").eq("is_active", true);
    if (!error && data && data.length > 0) return data as HotelRoom[];
  }
  return SEED_HOTEL_ROOMS;
}

export async function getProducts(): Promise<Product[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb.from("products").select("*").eq("is_active", true);
    if (!error && data && data.length > 0) return data as Product[];
  }
  return SEED_PRODUCTS;
}

export async function getPets(): Promise<Pet[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb.from("pets").select("*").order("created_at", { ascending: false });
    if (!error && data) return data as Pet[];
  }
  return readLocal<Pet[]>(STORAGE_KEYS.pets, SEED_PETS);
}

export async function addPet(pet: Omit<Pet, "id">): Promise<Pet> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb.from("pets").insert(pet).select().single();
    if (!error && data) return data as Pet;
  }
  const newPet: Pet = { ...pet, id: `pet-${Date.now()}` };
  const list = readLocal<Pet[]>(STORAGE_KEYS.pets, SEED_PETS);
  writeLocal(STORAGE_KEYS.pets, [newPet, ...list]);
  return newPet;
}

export async function deletePet(id: string): Promise<void> {
  const sb = createClient();
  if (sb) {
    await sb.from("pets").delete().eq("id", id);
    return;
  }
  const list = readLocal<Pet[]>(STORAGE_KEYS.pets, SEED_PETS);
  writeLocal(
    STORAGE_KEYS.pets,
    list.filter((p) => p.id !== id)
  );
}

export async function getBookings(): Promise<Booking[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as Booking[];
  }
  return readLocal<Booking[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
}

export async function createBooking(
  booking: Omit<Booking, "id" | "status" | "created_at">
): Promise<Booking> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb
      .from("bookings")
      .insert({ ...booking, status: "menunggu" })
      .select()
      .single();
    if (!error && data) return data as Booking;
  }
  const created: Booking = {
    ...booking,
    id: `bk-${Date.now()}`,
    status: "menunggu",
    created_at: new Date().toISOString(),
  };
  const list = readLocal<Booking[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
  writeLocal(STORAGE_KEYS.bookings, [created, ...list]);
  return created;
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<void> {
  const sb = createClient();
  if (sb) {
    await sb.from("bookings").update({ status }).eq("id", id);
    return;
  }
  const list = readLocal<Booking[]>(STORAGE_KEYS.bookings, SEED_BOOKINGS);
  writeLocal(
    STORAGE_KEYS.bookings,
    list.map((b) => (b.id === id ? { ...b, status } : b))
  );
}

export async function getHotelLogs(): Promise<HotelDailyLog[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb
      .from("hotel_daily_logs")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as HotelDailyLog[];
  }
  return readLocal<HotelDailyLog[]>(STORAGE_KEYS.logs, SEED_HOTEL_LOGS);
}

export async function addHotelLog(log: Omit<HotelDailyLog, "id">): Promise<HotelDailyLog> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb.from("hotel_daily_logs").insert(log).select().single();
    if (!error && data) return data as HotelDailyLog;
  }
  const created: HotelDailyLog = { ...log, id: `log-${Date.now()}` };
  const list = readLocal<HotelDailyLog[]>(STORAGE_KEYS.logs, SEED_HOTEL_LOGS);
  writeLocal(STORAGE_KEYS.logs, [created, ...list]);
  return created;
}

export async function getHealthRecords(): Promise<HealthRecord[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb
      .from("health_records")
      .select("*")
      .order("visit_date", { ascending: false });
    if (!error && data) return data as HealthRecord[];
  }
  return readLocal<HealthRecord[]>(STORAGE_KEYS.health, SEED_HEALTH_RECORDS);
}

export async function addHealthRecord(record: Omit<HealthRecord, "id">): Promise<HealthRecord> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb.from("health_records").insert(record).select().single();
    if (!error && data) return data as HealthRecord;
  }
  const created: HealthRecord = { ...record, id: `hr-${Date.now()}` };
  const list = readLocal<HealthRecord[]>(STORAGE_KEYS.health, SEED_HEALTH_RECORDS);
  writeLocal(STORAGE_KEYS.health, [created, ...list]);
  return created;
}

export async function getOrders(): Promise<ShopOrder[]> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) return data as ShopOrder[];
  }
  return readLocal<ShopOrder[]>(STORAGE_KEYS.orders, SEED_ORDERS);
}

export async function createOrder(
  order: Omit<ShopOrder, "id" | "status" | "created_at">
): Promise<ShopOrder> {
  const sb = createClient();
  if (sb) {
    const { data, error } = await sb
      .from("orders")
      .insert({ ...order, status: "menunggu" })
      .select()
      .single();
    if (!error && data) return data as ShopOrder;

    // Fallback bila kolom migrasi QRIS belum dijalankan di Supabase
    const basePayload = {
      customer_name: order.customer_name,
      customer_phone: order.customer_phone,
      delivery_method: order.delivery_method,
      address: order.address,
      total_amount: order.total_amount,
      items_json: order.items_json,
      status: "menunggu",
    };
    const { data: baseData, error: baseError } = await sb
      .from("orders")
      .insert(basePayload)
      .select()
      .single();
    if (!baseError && baseData) {
      return {
        ...(baseData as ShopOrder),
        unique_code: order.unique_code,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
      };
    }
  }
  const created: ShopOrder = {
    ...order,
    id: `ord-${Date.now()}`,
    status: "menunggu",
    created_at: new Date().toISOString(),
  };
  const list = readLocal<ShopOrder[]>(STORAGE_KEYS.orders, SEED_ORDERS);
  writeLocal(STORAGE_KEYS.orders, [created, ...list]);
  return created;
}

export async function uploadProofFileToStorage(
  orderId: string,
  blob: Blob,
  fallbackDataUrl: string
): Promise<{ url: string; uploadedAt: string; usedStorage: boolean }> {
  const sb = createClient();
  if (sb) {
    const filePath = `proofs/${orderId}-${Date.now()}.jpg`;
    const { error: uploadErr } = await sb.storage
      .from("payment-proofs")
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (!uploadErr) {
      const { data: pub } = sb.storage
        .from("payment-proofs")
        .getPublicUrl(filePath);
      if (pub?.publicUrl) {
        const uploadedAt = await uploadPaymentProof(orderId, pub.publicUrl);
        return { url: pub.publicUrl, uploadedAt, usedStorage: true };
      }
    }
  }

  // Fallback otomatis bila bucket Storage belum dibuat atau Mode Demo
  const uploadedAt = await uploadPaymentProof(orderId, fallbackDataUrl);
  return { url: fallbackDataUrl, uploadedAt, usedStorage: false };
}

export async function uploadPaymentProof(
  id: string,
  proofUrl: string
): Promise<string> {
  const uploadedAt = new Date().toISOString();
  const sb = createClient();
  if (sb) {
    const { error } = await sb
      .from("orders")
      .update({
        payment_proof_url: proofUrl,
        payment_status: "menunggu_verifikasi",
        payment_uploaded_at: uploadedAt,
      })
      .eq("id", id);
    if (!error) return uploadedAt;

    // Fallback bila kolom payment_uploaded_at belum dimigrasi
    const { error: baseError } = await sb
      .from("orders")
      .update({
        payment_proof_url: proofUrl,
        payment_status: "menunggu_verifikasi",
      })
      .eq("id", id);
    if (!baseError) return uploadedAt;
  }
  const list = readLocal<ShopOrder[]>(STORAGE_KEYS.orders, SEED_ORDERS);
  writeLocal(
    STORAGE_KEYS.orders,
    list.map((o) =>
      o.id === id
        ? {
            ...o,
            payment_proof_url: proofUrl,
            payment_status: "menunggu_verifikasi",
            payment_uploaded_at: uploadedAt,
          }
        : o
    )
  );
  return uploadedAt;
}

export async function updatePaymentStatus(
  id: string,
  payment_status: NonNullable<ShopOrder["payment_status"]>
): Promise<void> {
  const paidAt = payment_status === "lunas" ? new Date().toISOString() : null;
  const sb = createClient();
  if (sb) {
    const { error } = await sb
      .from("orders")
      .update({ payment_status, paid_at: paidAt })
      .eq("id", id);
    if (!error) return;

    const { error: baseError } = await sb
      .from("orders")
      .update({ payment_status })
      .eq("id", id);
    if (!baseError) return;
  }
  const list = readLocal<ShopOrder[]>(STORAGE_KEYS.orders, SEED_ORDERS);
  writeLocal(
    STORAGE_KEYS.orders,
    list.map((o) => (o.id === id ? { ...o, payment_status, paid_at: paidAt } : o))
  );
}

export async function updateOrderStatus(
  id: string,
  status: ShopOrder["status"]
): Promise<void> {
  const sb = createClient();
  if (sb) {
    await sb.from("orders").update({ status }).eq("id", id);
    return;
  }
  const list = readLocal<ShopOrder[]>(STORAGE_KEYS.orders, SEED_ORDERS);
  writeLocal(
    STORAGE_KEYS.orders,
    list.map((o) => (o.id === id ? { ...o, status } : o))
  );
}

export { isSupabaseConfigured };
