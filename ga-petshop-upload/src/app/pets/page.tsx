"use client";

import { useEffect, useState } from "react";
import { PawPrint, Plus, Trash2, Calendar, History, ShoppingBag, Search } from "lucide-react";
import { addPet, deletePet, getBookings, getOrders, getPets } from "@/lib/data-store";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusTracker } from "@/components/StatusTracker";
import { QrisPaymentCard } from "@/components/QrisPaymentCard";
import type { Booking, Pet, ShopOrder, SpeciesKey } from "@/lib/types";
import {
  SPECIES_OPTIONS,
  STATUS_STYLES,
  cn,
  formatDateID,
  formatDateTimeID,
  formatRupiah,
  getSpeciesLabel,
} from "@/lib/utils";

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [openPayOrderId, setOpenPayOrderId] = useState<string | null>(null);
  const [trackQuery, setTrackQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [species, setSpecies] = useState<SpeciesKey>("kucing");
  const [breed, setBreed] = useState("");
  const [ageMonths, setAgeMonths] = useState(12);
  const [weightKg, setWeightKg] = useState(2.5);
  const [gender, setGender] = useState<"jantan" | "betina">("jantan");
  const [notes, setNotes] = useState("");
  const [nextVaccineDate, setNextVaccineDate] = useState("");

  const refresh = async () => {
    setLoading(true);
    try {
      const [p, b, o] = await Promise.all([getPets(), getBookings(), getOrders()]);
      setPets(p);
      setBookings(b);
      setOrders(o);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addPet({
      name,
      species,
      breed,
      age_months: Number(ageMonths),
      weight_kg: Number(weightKg),
      gender,
      notes,
      next_vaccine_date: nextVaccineDate || undefined,
    });
    setName("");
    setBreed("");
    setNotes("");
    setNextVaccineDate("");
    setShowForm(false);
    refresh();
  };

  const handleDelete = async (id: string) => {
    await deletePet(id);
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#0b3970] md:text-3xl">
            Hewanku & Riwayat Booking
          </h1>
          <p className="text-sm text-slate-600">
            Simpan profil hewan peliharaan Anda untuk booking grooming, hotel & kesehatan lebih cepat.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" />
          Tambah Hewan
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card-soft rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-black text-[#0b3970]">Profil Hewan Baru</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-bold text-slate-700">
              Nama Hewan *
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              Jenis Hewan *
              <select
                value={species}
                onChange={(e) => setSpecies(e.target.value as SpeciesKey)}
                className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
              >
                {SPECIES_OPTIONS.map((sp) => (
                  <option key={sp.key} value={sp.key}>
                    {sp.emoji} {sp.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              Ras / Varian
              <input
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="Persia, Poodle, Classic Grey..."
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              Umur (bulan)
              <input
                type="number"
                min={1}
                value={ageMonths}
                onChange={(e) => setAgeMonths(Number(e.target.value))}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              Berat (kg)
              <input
                type="number"
                step="0.01"
                min={0.01}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              Jadwal Vaksin Berikutnya
              <input
                type="date"
                value={nextVaccineDate}
                onChange={(e) => setNextVaccineDate(e.target.value)}
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(["jantan", "betina"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={cn(
                  "rounded-xl border-2 px-4 py-1.5 text-xs font-bold capitalize",
                  gender === g
                    ? "border-[#0088ee] bg-sky-50 text-[#0b3970]"
                    : "border-sky-100 text-slate-500"
                )}
              >
                {g}
              </button>
            ))}
          </div>
          <label className="block space-y-1 text-xs font-bold text-slate-700">
            Catatan Karakter / Alergi
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm outline-none focus:border-[#0088ee]"
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-orange rounded-xl px-5 py-2.5 text-sm">
              Simpan Hewan
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Pet Cards */}
      {loading ? (
        <div className="card-soft rounded-3xl">
          <LoadingSpinner label="Memuat data hewan peliharaan..." />
        </div>
      ) : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pets.map((pet) => (
          <div key={pet.id} className="card-soft rounded-3xl p-5 space-y-2.5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#0088ee]">
                  <PawPrint className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0b3970]">{pet.name}</h3>
                  <p className="text-xs font-bold text-[#ff8c1a]">
                    {getSpeciesLabel(pet.species)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(pet.id)}
                title="Hapus hewan"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-bold text-slate-600">
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5">{pet.breed || "Mix"}</span>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 capitalize">{pet.gender}</span>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5">{pet.age_months} bln</span>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5">{pet.weight_kg} kg</span>
            </div>
            {pet.notes && <p className="text-xs text-slate-600">{pet.notes}</p>}
            {pet.next_vaccine_date && (
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <Calendar className="h-3.5 w-3.5" />
                Vaksin berikutnya: {formatDateID(pet.next_vaccine_date)}
              </div>
            )}
          </div>
        ))}
      </div>
      )}

      {/* Tracker Filter */}
      <div className="card-soft rounded-2xl p-3.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={trackQuery}
            onChange={(e) => setTrackQuery(e.target.value)}
            placeholder="Lacak pesanan / booking (cari kode ID, nama hewan, nama pemilik, atau no. WA)..."
            className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#0088ee]"
          />
        </div>
      </div>

      {/* Booking History */}
      <div id="riwayat" className="card-soft rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#0088ee]" />
          <h2 className="text-lg font-black text-[#0b3970]">
            Riwayat & Tracker Booking Layanan
          </h2>
        </div>

        {loading ? (
          <LoadingSpinner compact label="Memuat riwayat booking..." />
        ) : (() => {
          const q = trackQuery.trim().toLowerCase();
          const filteredBookings = bookings.filter(
            (bk) =>
              !q ||
              bk.id.toLowerCase().includes(q) ||
              bk.pet_name.toLowerCase().includes(q) ||
              bk.customer_name.toLowerCase().includes(q) ||
              bk.customer_phone.toLowerCase().includes(q) ||
              bk.package_name.toLowerCase().includes(q)
          );
          return filteredBookings.length === 0 ? (
            <p className="text-sm text-slate-500">
              {q ? "Tidak ada booking yang cocok dengan pencarian." : "Belum ada booking layanan."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((bk) => {
                const st = STATUS_STYLES[bk.status] ?? STATUS_STYLES.menunggu;
                return (
                  <div
                    key={bk.id}
                    className="rounded-2xl border border-sky-100 bg-[#f9fcff] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-[#0b3970]">
                            {bk.package_name}
                          </span>
                          <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#0088ee]">
                            {bk.booking_type} • {bk.service_mode}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-slate-400">
                            #{bk.id.slice(0, 8)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Hewan: <strong>{bk.pet_name}</strong> ({getSpeciesLabel(bk.pet_species)}) •{" "}
                          Jadwal: {formatDateID(bk.scheduled_date)} {bk.scheduled_time}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Dibuat: {formatDateTimeID(bk.created_at)}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <span
                          className={cn(
                            "inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold",
                            st.className
                          )}
                        >
                          {st.label}
                        </span>
                        <div className="text-sm font-black text-[#0b3970]">
                          {formatRupiah(bk.total_price)}
                        </div>
                      </div>
                    </div>
                    <StatusTracker status={bk.status} type="booking" />
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Pet Shop Orders History */}
      <div id="pesanan-shop" className="card-soft rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-[#ff8c1a]" />
          <h2 className="text-lg font-black text-[#0b3970]">
            Riwayat & Tracker Pesanan Pet Shop
          </h2>
        </div>

        {loading ? (
          <LoadingSpinner compact label="Memuat pesanan Pet Shop..." />
        ) : (() => {
          const q = trackQuery.trim().toLowerCase();
          const filteredOrders = orders.filter(
            (ord) =>
              !q ||
              ord.id.toLowerCase().includes(q) ||
              ord.customer_name.toLowerCase().includes(q) ||
              ord.customer_phone.toLowerCase().includes(q)
          );
          return filteredOrders.length === 0 ? (
            <p className="text-sm text-slate-500">
              {q ? "Tidak ada pesanan shop yang cocok dengan pencarian." : "Belum ada pesanan Pet Shop."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((ord) => {
                const st = STATUS_STYLES[ord.status] ?? STATUS_STYLES.menunggu;
                return (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-sky-100 bg-[#f9fcff] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-[#0b3970]">
                            {ord.customer_name}
                          </span>
                          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#e87500]">
                            {ord.delivery_method === "kirim_kurir" ? "Kirim Kurir" : "Ambil di Toko"}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-slate-400">
                            #{ord.id.slice(0, 8)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {Array.isArray(ord.items_json)
                            ? ord.items_json
                                .map((it) => `${it.name} x${it.quantity}`)
                                .join(", ")
                            : "-"}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Dibuat: <strong>{formatDateTimeID(ord.created_at)}</strong> • {ord.address}
                        </p>
                        {(ord.payment_uploaded_at || ord.paid_at) && (
                          <p className="text-[11px] text-slate-500">
                            {ord.payment_uploaded_at && (
                              <span>
                                Bukti bayar: <strong>{formatDateTimeID(ord.payment_uploaded_at)}</strong>
                              </span>
                            )}
                            {ord.payment_uploaded_at && ord.paid_at && " • "}
                            {ord.paid_at && (
                              <span className="text-emerald-700">
                                Lunas: <strong>{formatDateTimeID(ord.paid_at)}</strong>
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                      <div className="text-right space-y-1">
                        <span
                          className={cn(
                            "inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold",
                            st.className
                          )}
                        >
                          {st.label}
                        </span>
                        <div className="text-sm font-black text-[#0b3970]">
                          {formatRupiah(ord.total_amount)}
                        </div>
                        {ord.delivery_method === "kirim_kurir" && (
                          <div className="flex flex-wrap justify-end items-center gap-1.5">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                                ord.payment_status === "lunas"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : ord.payment_status === "menunggu_verifikasi"
                                  ? "bg-sky-100 text-sky-700"
                                  : "bg-amber-100 text-amber-800"
                              )}
                            >
                              {ord.payment_status === "lunas"
                                ? "Lunas"
                                : ord.payment_status === "menunggu_verifikasi"
                                ? "Menunggu Verifikasi"
                                : "Belum Bayar"}
                            </span>
                            {ord.payment_status !== "lunas" && (
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenPayOrderId((prev) =>
                                    prev === ord.id ? null : ord.id
                                  )
                                }
                                className="text-[10px] font-extrabold text-[#0088ee] underline"
                              >
                                {openPayOrderId === ord.id
                                  ? "Tutup QRIS"
                                  : ord.payment_proof_url
                                  ? "Lihat Bukti"
                                  : "Bayar / Upload Bukti"}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <StatusTracker status={ord.status} type="order" />
                    {openPayOrderId === ord.id && (
                      <div className="mt-3">
                        <QrisPaymentCard
                          orderId={ord.id}
                          subtotal={Math.max(0, ord.total_amount - (ord.unique_code ?? 0))}
                          uniqueCode={ord.unique_code ?? 0}
                          totalAmount={ord.total_amount}
                          createdAt={ord.created_at}
                          paymentUploadedAt={ord.payment_uploaded_at}
                          paidAt={ord.paid_at}
                          existingProofUrl={ord.payment_proof_url}
                          onProofUploaded={() => refresh()}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
