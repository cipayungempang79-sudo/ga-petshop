"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Hotel,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  CalendarDays,
  HeartHandshake,
} from "lucide-react";
import { createBooking, getHotelLogs, getHotelRooms } from "@/lib/data-store";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { HotelDailyLog, HotelRoom, SpeciesKey } from "@/lib/types";
import {
  SPECIES_OPTIONS,
  buildWhatsAppLink,
  calculateNights,
  cn,
  formatDateID,
  formatRupiah,
  getSpeciesLabel,
} from "@/lib/utils";

export default function HotelPage() {
  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [logs, setLogs] = useState<HotelDailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [petName, setPetName] = useState("");
  const [species, setSpecies] = useState<SpeciesKey>("kucing");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [checkIn, setCheckIn] = useState("2026-12-25");
  const [checkOut, setCheckOut] = useState("2026-12-27");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ id: string; waUrl: string } | null>(null);

  useEffect(() => {
    Promise.all([getHotelRooms(), getHotelLogs()])
      .then(([roomData, logData]) => {
        setRooms(roomData);
        if (roomData.length > 0) setSelectedRoomId(roomData[0].id);
        setLogs(logData);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? rooms[0],
    [rooms, selectedRoomId]
  );

  const nights = calculateNights(checkIn, checkOut);
  const totalPrice = (selectedRoom?.price_per_night ?? 0) * nights;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setSubmitting(true);
    try {
      const booking = await createBooking({
        customer_name: customerName,
        customer_phone: customerPhone,
        booking_type: "hotel",
        service_mode: "toko",
        pet_name: petName,
        pet_species: species,
        package_name: selectedRoom.name,
        scheduled_date: checkIn,
        scheduled_time: "09:00",
        check_out_date: checkOut,
        address: "Check-in di G.A Petshop",
        notes,
        total_price: totalPrice,
      });

      const waUrl = buildWhatsAppLink(
        `Halo G.A Petshop! Saya ingin reservasi Pet Hotel:\n` +
          `• ID: ${booking.id}\n` +
          `• Pemilik: ${customerName} (${customerPhone})\n` +
          `• Hewan: ${petName} (${getSpeciesLabel(species)})\n` +
          `• Kamar: ${selectedRoom.name}\n` +
          `• Check-in: ${checkIn} s/d Check-out: ${checkOut} (${nights} malam)\n` +
          `• Total Estimasi: ${formatRupiah(totalPrice)}`
      );
      setResult({ id: booking.id, waUrl });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-soft rounded-3xl bg-gradient-to-r from-[#0b3970] to-[#0088ee] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-400/30 px-3 py-1 text-[11px] font-extrabold">
              <Sparkles className="h-3.5 w-3.5" />
              AC 24 JAM • UPDATE FOTO HARIAN
            </span>
            <h1 className="text-2xl font-black md:text-3xl">G.A Pet Hotel</h1>
            <p className="text-sm text-sky-100">
              Penitipan nyaman untuk kucing, anjing, sugar glider, musang/ferret, dan hewan kecil lainnya.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
            <Hotel className="h-9 w-9 text-orange-300" />
          </div>
        </div>
      </div>

      {result ? (
        <div className="card-soft rounded-3xl border-emerald-200 bg-emerald-50/80 p-6 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="text-xl font-black text-emerald-900">
            Reservasi Pet Hotel Berhasil!
          </h2>
          <p className="text-sm text-emerald-800">
            Kode reservasi: <strong className="font-mono">{result.id}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={result.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-orange inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm"
            >
              <PhoneCall className="h-4 w-4" />
              Konfirmasi via WhatsApp
            </a>
            <Link
              href="/pets#riwayat"
              className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm"
            >
              Lacak Status Booking
            </Link>
            <button
              onClick={() => setResult(null)}
              className="rounded-2xl border border-emerald-300 bg-white px-5 py-3 text-sm font-bold text-emerald-800"
            >
              Kembali ke Kamar
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Room Selection */}
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-black text-[#0b3970]">Pilih Tipe Kamar</h2>
            {loading ? (
              <div className="card-soft rounded-3xl">
                <LoadingSpinner label="Memuat kamar Pet Hotel..." />
              </div>
            ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {rooms.map((rm) => {
                const active = rm.id === selectedRoom?.id;
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => setSelectedRoomId(rm.id)}
                    className={cn(
                      "card-soft rounded-3xl p-5 text-left transition border-2",
                      active
                        ? "border-[#0088ee] bg-sky-50/80"
                        : "border-sky-100 hover:border-sky-200"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-extrabold text-orange-700 uppercase">
                        {rm.tier}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        Tersedia {rm.available_units} unit
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-black text-[#0b3970]">
                      {rm.name}
                    </h3>
                    <p className="text-xs font-bold text-slate-500">{rm.species_label}</p>
                    <div className="mt-2 text-lg font-black text-[#0088ee]">
                      {formatRupiah(rm.price_per_night)}
                      <span className="text-xs font-semibold text-slate-500"> /malam</span>
                    </div>
                    <ul className="mt-3 space-y-1 text-xs text-slate-600">
                      {rm.facilities.map((f) => (
                        <li key={f} className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff8c1a]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
            )}

            {/* Daily Logs Preview */}
            <div className="card-soft rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-[#ff8c1a]" />
                <h2 className="text-base font-black text-[#0b3970]">
                  Contoh Laporan Harian Tamu Hotel
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {loading ? (
                  <div className="sm:col-span-2">
                    <LoadingSpinner compact label="Memuat laporan harian..." />
                  </div>
                ) : logs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-2xl border border-sky-100 bg-[#f4faff] p-3.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-[#0b3970]">{log.pet_name}</span>
                      <span className="text-[10px] font-bold text-slate-500">
                        {formatDateID(log.log_date)}
                      </span>
                    </div>
                    <p className="text-emerald-700 font-bold">Makan: {log.appetite}</p>
                    <p className="text-[#0088ee] font-bold">Mood: {log.mood}</p>
                    <p className="text-slate-600">{log.activity_note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="card-soft rounded-3xl p-5 space-y-4 lg:col-span-5 h-fit"
          >
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#0088ee]" />
              <h2 className="text-base font-black text-[#0b3970]">
                Form Reservasi Check-In
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Check-In *
                <input
                  required
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Check-Out *
                <input
                  required
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Nama Hewan *
                <input
                  required
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="Nama hewan"
                  className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Jenis Hewan *
                <select
                  value={species}
                  onChange={(e) => setSpecies(e.target.value as SpeciesKey)}
                  className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                >
                  {SPECIES_OPTIONS.map((sp) => (
                    <option key={sp.key} value={sp.key}>
                      {sp.emoji} {sp.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Nama Pemilik *
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap"
                className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
              />
            </label>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              No. WhatsApp *
              <input
                required
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
              />
            </label>

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Catatan Pakan / Alergi
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Jadwal makan, bawa pakan sendiri, vitamin, dll."
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-medium outline-none focus:border-[#0088ee]"
              />
            </label>

            <div className="rounded-2xl border border-sky-200 bg-[#eaf6ff] p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-600">
                  {selectedRoom?.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  {nights} malam × {formatRupiah(selectedRoom?.price_per_night ?? 0)}
                </div>
              </div>
              <div className="text-xl font-black text-[#0b3970]">
                {formatRupiah(totalPrice)}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full rounded-2xl py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? "Memproses..." : "Pesan Kamar Pet Hotel"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
