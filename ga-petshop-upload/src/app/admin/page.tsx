"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  CalendarCheck,
  Hotel,
  ShoppingBag,
  PawPrint,
  Plus,
} from "lucide-react";
import {
  addHotelLog,
  getBookings,
  getOrders,
  getPets,
  updateBookingStatus,
  updateOrderStatus,
  updatePaymentStatus,
} from "@/lib/data-store";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { Booking, BookingStatus, Pet, ShopOrder } from "@/lib/types";
import {
  STATUS_STYLES,
  cn,
  formatDateID,
  formatDateTimeID,
  formatRupiah,
  getSpeciesLabel,
} from "@/lib/utils";

const STATUS_OPTIONS: BookingStatus[] = [
  "menunggu",
  "dikonfirmasi",
  "diproses",
  "selesai",
  "dibatalkan",
];

const ORDER_STATUS_OPTIONS: ShopOrder["status"][] = [
  "menunggu",
  "dikonfirmasi",
  "dikirim",
  "selesai",
  "dibatalkan",
];

export default function AdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [logPetName, setLogPetName] = useState("");
  const [logAppetite, setLogAppetite] = useState("Lahap (100%)");
  const [logMood, setLogMood] = useState("Ceria & Aktif");
  const [logNote, setLogNote] = useState("");
  const [logSaved, setLogSaved] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const [b, o, p] = await Promise.all([getBookings(), getOrders(), getPets()]);
      setBookings(b);
      setOrders(o);
      setPets(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    await updateBookingStatus(id, status);
    refresh();
  };

  const handleOrderStatusChange = async (id: string, status: ShopOrder["status"]) => {
    await updateOrderStatus(id, status);
    refresh();
  };

  const handleMarkPaid = async (id: string) => {
    await updatePaymentStatus(id, "lunas");
    refresh();
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    await addHotelLog({
      pet_name: logPetName,
      log_date: new Date().toISOString().slice(0, 10),
      appetite: logAppetite,
      mood: logMood,
      activity_note: logNote,
    });
    setLogPetName("");
    setLogNote("");
    setLogSaved(true);
    setTimeout(() => setLogSaved(false), 3000);
  };

  const activeHotel = bookings.filter(
    (b) => b.booking_type === "hotel" && b.status !== "selesai" && b.status !== "dibatalkan"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0b3970] px-3 py-1 text-[10px] font-extrabold text-white uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-orange-300" />
            Panel Operasional G.A Petshop
          </div>
          <h1 className="mt-2 text-2xl font-black text-[#0b3970]">
            Dashboard Admin Ringkas
          </h1>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card-soft rounded-2xl p-4">
          <CalendarCheck className="h-5 w-5 text-[#0088ee]" />
          <div className="mt-2 text-2xl font-black text-[#0b3970]">{bookings.length}</div>
          <div className="text-xs font-bold text-slate-500">Total Booking</div>
        </div>
        <div className="card-soft rounded-2xl p-4">
          <Hotel className="h-5 w-5 text-[#ff8c1a]" />
          <div className="mt-2 text-2xl font-black text-[#0b3970]">{activeHotel}</div>
          <div className="text-xs font-bold text-slate-500">Tamu Hotel Aktif</div>
        </div>
        <div className="card-soft rounded-2xl p-4">
          <ShoppingBag className="h-5 w-5 text-emerald-600" />
          <div className="mt-2 text-2xl font-black text-[#0b3970]">{orders.length}</div>
          <div className="text-xs font-bold text-slate-500">Pesanan Shop</div>
        </div>
        <div className="card-soft rounded-2xl p-4">
          <PawPrint className="h-5 w-5 text-indigo-600" />
          <div className="mt-2 text-2xl font-black text-[#0b3970]">{pets.length}</div>
          <div className="text-xs font-bold text-slate-500">Hewan Terdaftar</div>
        </div>
      </div>

      {/* Bookings Management */}
      <div className="card-soft rounded-3xl p-5 space-y-4">
        <h2 className="text-lg font-black text-[#0b3970]">Kelola Status Booking</h2>
        {loading ? (
          <LoadingSpinner label="Memuat data booking dari Supabase..." />
        ) : bookings.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada booking masuk.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-sky-100 text-slate-500">
                  <th className="py-2.5 pr-3 font-extrabold">Pelanggan</th>
                  <th className="py-2.5 pr-3 font-extrabold">Hewan</th>
                  <th className="py-2.5 pr-3 font-extrabold">Layanan</th>
                  <th className="py-2.5 pr-3 font-extrabold">Jadwal</th>
                  <th className="py-2.5 pr-3 font-extrabold">Total</th>
                  <th className="py-2.5 font-extrabold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-50">
                {bookings.map((bk) => {
                  const st = STATUS_STYLES[bk.status] ?? STATUS_STYLES.menunggu;
                  return (
                    <tr key={bk.id}>
                      <td className="py-3 pr-3">
                        <div className="font-black text-[#0b3970]">{bk.customer_name}</div>
                        <div className="text-slate-500">{bk.customer_phone}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-bold">{bk.pet_name}</div>
                        <div className="text-slate-500">{getSpeciesLabel(bk.pet_species)}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-bold">{bk.package_name}</div>
                        <div className="uppercase text-[10px] font-bold text-[#0088ee]">
                          {bk.booking_type} • {bk.service_mode}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        {formatDateID(bk.scheduled_date)}
                        <div className="text-slate-500">{bk.scheduled_time}</div>
                      </td>
                      <td className="py-3 pr-3 font-black text-[#0b3970]">
                        {formatRupiah(bk.total_price)}
                      </td>
                      <td className="py-3">
                        <select
                          value={bk.status}
                          onChange={(e) =>
                            handleStatusChange(bk.id, e.target.value as BookingStatus)
                          }
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[11px] font-extrabold outline-none",
                            st.className
                          )}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {STATUS_STYLES[opt].label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shop Orders Management */}
      <div className="card-soft rounded-3xl p-5 space-y-4">
        <h2 className="text-lg font-black text-[#0b3970]">
          Kelola Status Pesanan Pet Shop
        </h2>
        {loading ? (
          <LoadingSpinner compact label="Memuat pesanan Pet Shop..." />
        ) : orders.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada pesanan Pet Shop masuk.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-sky-100 text-slate-500">
                  <th className="py-2.5 pr-3 font-extrabold">Pelanggan</th>
                  <th className="py-2.5 pr-3 font-extrabold">Produk</th>
                  <th className="py-2.5 pr-3 font-extrabold">Pengiriman</th>
                  <th className="py-2.5 pr-3 font-extrabold">Total & QRIS</th>
                  <th className="py-2.5 font-extrabold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-50">
                {orders.map((ord) => {
                  const st = STATUS_STYLES[ord.status] ?? STATUS_STYLES.menunggu;
                  const payStatus = ord.payment_status ?? "belum_bayar";
                  return (
                    <tr key={ord.id}>
                      <td className="py-3 pr-3">
                        <div className="font-black text-[#0b3970]">{ord.customer_name}</div>
                        <div className="text-slate-500">{ord.customer_phone}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-slate-700">
                          {Array.isArray(ord.items_json)
                            ? ord.items_json.map((it) => `${it.name} x${it.quantity}`).join(", ")
                            : "-"}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Order: {formatDateTimeID(ord.created_at)}
                        </div>
                        {ord.payment_uploaded_at && (
                          <div className="text-[10px] text-sky-700">
                            Bukti: {formatDateTimeID(ord.payment_uploaded_at)}
                          </div>
                        )}
                        {ord.paid_at && (
                          <div className="text-[10px] font-bold text-emerald-700">
                            Lunas: {formatDateTimeID(ord.paid_at)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-bold uppercase text-[10px] text-[#e87500]">
                          {ord.delivery_method === "kirim_kurir" ? "Kirim Kurir" : "Ambil Toko"}
                        </div>
                        <div className="text-slate-500">{ord.address}</div>
                      </td>
                      <td className="py-3 pr-3 space-y-1">
                        <div className="font-black text-[#0b3970]">
                          {formatRupiah(ord.total_amount)}
                        </div>
                        {ord.unique_code ? (
                          <div className="text-[10px] font-bold text-[#e87500]">
                            Kode unik: {ord.unique_code}
                          </div>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                              payStatus === "lunas"
                                ? "bg-emerald-100 text-emerald-700"
                                : payStatus === "menunggu_verifikasi"
                                ? "bg-sky-100 text-sky-700"
                                : "bg-amber-100 text-amber-800"
                            )}
                          >
                            {payStatus === "lunas"
                              ? "Lunas"
                              : payStatus === "menunggu_verifikasi"
                              ? "Menunggu Verifikasi"
                              : "Belum Bayar"}
                          </span>
                          {ord.payment_proof_url && (
                            <a
                              href={ord.payment_proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] font-extrabold text-[#0088ee] underline"
                            >
                              Lihat Bukti
                            </a>
                          )}
                          {payStatus !== "lunas" && ord.delivery_method === "kirim_kurir" && (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(ord.id)}
                              className="rounded-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-700"
                            >
                              Tandai Lunas
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              ord.id,
                              e.target.value as ShopOrder["status"]
                            )
                          }
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[11px] font-extrabold outline-none",
                            st.className
                          )}
                        >
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {STATUS_STYLES[opt].label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Daily Hotel Log Input */}
      <form onSubmit={handleAddLog} className="card-soft rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-[#0b3970]">
            Tambah Laporan Harian Pet Hotel
          </h2>
          {logSaved && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
              Laporan berhasil disimpan!
            </span>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            value={logPetName}
            onChange={(e) => setLogPetName(e.target.value)}
            placeholder="Nama hewan (mis. Bruno)"
            className="rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
          />
          <input
            required
            value={logAppetite}
            onChange={(e) => setLogAppetite(e.target.value)}
            placeholder="Nafsu makan"
            className="rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
          />
          <input
            required
            value={logMood}
            onChange={(e) => setLogMood(e.target.value)}
            placeholder="Mood hewan"
            className="rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            required
            value={logNote}
            onChange={(e) => setLogNote(e.target.value)}
            placeholder="Catatan aktivitas (jalan pagi, minum cukup, tidur nyenyak...)"
            className="flex-1 min-w-[240px] rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
          />
          <button
            type="submit"
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm"
          >
            <Plus className="h-4 w-4" />
            Simpan Laporan
          </button>
        </div>
      </form>
    </div>
  );
}
