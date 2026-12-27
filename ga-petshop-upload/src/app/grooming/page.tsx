"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Scissors,
  Home,
  Store,
  CheckCircle2,
  Clock,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import { createBooking, getPets, getServices } from "@/lib/data-store";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { Pet, ServicePackage, SpeciesKey } from "@/lib/types";
import {
  SPECIES_OPTIONS,
  buildWhatsAppLink,
  cn,
  formatRupiah,
  getSpeciesLabel,
} from "@/lib/utils";

export default function GroomingPage() {
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [serviceMode, setServiceMode] = useState<"toko" | "panggilan">("panggilan");
  const [species, setSpecies] = useState<SpeciesKey>("kucing");
  const [petName, setPetName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [scheduledDate, setScheduledDate] = useState("2026-12-24");
  const [scheduledTime, setScheduledTime] = useState("10:00");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<{ id: string; waUrl: string } | null>(null);

  useEffect(() => {
    Promise.all([getServices("grooming"), getPets()])
      .then(([serviceData, petData]) => {
        setServices(serviceData);
        if (serviceData.length > 0) setSelectedServiceId(serviceData[0].id);
        setPets(petData);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? services[0],
    [services, selectedServiceId]
  );

  const totalPrice = useMemo(() => {
    if (!selectedService) return 0;
    const fee = serviceMode === "panggilan" ? selectedService.home_service_fee : 0;
    return selectedService.base_price + fee;
  }, [selectedService, serviceMode]);

  const handleSelectSavedPet = (pet: Pet) => {
    setPetName(pet.name);
    setSpecies(pet.species);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setSubmitting(true);
    try {
      const booking = await createBooking({
        customer_name: customerName,
        customer_phone: customerPhone,
        booking_type: "grooming",
        service_mode: serviceMode,
        pet_name: petName,
        pet_species: species,
        package_name: selectedService.name,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        address: serviceMode === "panggilan" ? address : "Datang ke toko G.A Petshop",
        notes,
        total_price: totalPrice,
      });

      const waUrl = buildWhatsAppLink(
        `Halo G.A Petshop! Saya sudah booking Grooming:\n` +
          `• ID: ${booking.id}\n` +
          `• Nama: ${customerName} (${customerPhone})\n` +
          `• Hewan: ${petName} (${getSpeciesLabel(species)})\n` +
          `• Layanan: ${selectedService.name}\n` +
          `• Mode: ${serviceMode === "panggilan" ? "Panggilan ke Rumah" : "Datang ke Toko"}\n` +
          `• Jadwal: ${scheduledDate} jam ${scheduledTime}\n` +
          `${serviceMode === "panggilan" ? `• Alamat: ${address}\n` : ""}` +
          `• Estimasi: ${formatRupiah(totalPrice)}`
      );
      setSubmittedMsg({ id: booking.id, waUrl });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card-soft rounded-3xl bg-gradient-to-r from-[#0088ee] to-[#0b3970] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-extrabold">
              <Sparkles className="h-3.5 w-3.5" />
              MENERIMA PANGGILAN • SEGALA JENIS HEWAN
            </span>
            <h1 className="text-2xl font-black md:text-3xl">
              Grooming & Home Service
            </h1>
            <p className="text-sm text-sky-100">
              Pilih paket grooming di toko atau tim kami datang langsung ke rumah Anda.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
            <Scissors className="h-9 w-9 text-orange-300" />
          </div>
        </div>
      </div>

      {submittedMsg ? (
        <div className="card-soft rounded-3xl border-emerald-200 bg-emerald-50/80 p-6 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="text-xl font-black text-emerald-900">
            Booking Grooming Berhasil!
          </h2>
          <p className="text-sm text-emerald-800">
            Kode booking Anda: <strong className="font-mono">{submittedMsg.id}</strong>.
            Silakan konfirmasi cepat via WhatsApp agar jadwal segera dikunci.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={submittedMsg.waUrl}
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
              onClick={() => {
                setSubmittedMsg(null);
                setPetName("");
                setNotes("");
              }}
              className="rounded-2xl border border-emerald-300 bg-white px-5 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
            >
              Buat Booking Lain
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Service Mode + Packages */}
          <div className="space-y-5 lg:col-span-6">
            <div className="card-soft rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-black text-[#0b3970]">
                1. Pilih Lokasi Layanan
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setServiceMode("panggilan")}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 p-4 text-center transition",
                    serviceMode === "panggilan"
                      ? "border-[#ff8c1a] bg-orange-50 text-[#0b3970]"
                      : "border-sky-100 bg-white text-slate-600 hover:border-sky-200"
                  )}
                >
                  <Home
                    className={cn(
                      "h-6 w-6",
                      serviceMode === "panggilan" ? "text-[#ff8c1a]" : "text-slate-400"
                    )}
                  />
                  <span className="text-sm font-black">Panggilan ke Rumah</span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Home Service praktis
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceMode("toko")}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 p-4 text-center transition",
                    serviceMode === "toko"
                      ? "border-[#0088ee] bg-sky-50 text-[#0b3970]"
                      : "border-sky-100 bg-white text-slate-600 hover:border-sky-200"
                  )}
                >
                  <Store
                    className={cn(
                      "h-6 w-6",
                      serviceMode === "toko" ? "text-[#0088ee]" : "text-slate-400"
                    )}
                  />
                  <span className="text-sm font-black">Datang ke Toko</span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Bebas biaya transport
                  </span>
                </button>
              </div>
            </div>

            <div className="card-soft rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-black text-[#0b3970]">
                2. Pilih Paket Grooming
              </h2>
              {loading ? (
                <LoadingSpinner compact label="Memuat paket grooming..." />
              ) : (
              <div className="space-y-2.5">
                {services.map((srv) => {
                  const active = srv.id === selectedService?.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setSelectedServiceId(srv.id)}
                      className={cn(
                        "w-full rounded-2xl border-2 p-4 text-left transition",
                        active
                          ? "border-[#0088ee] bg-sky-50/80"
                          : "border-sky-100 bg-white hover:border-sky-200"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-black text-[#0b3970]">
                            {srv.name}
                          </div>
                          <p className="mt-1 text-xs text-slate-600">{srv.description}</p>
                          <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                            <Clock className="h-3 w-3" />
                            ± {srv.duration_minutes} menit
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-[#0088ee]">
                            {formatRupiah(srv.base_price)}
                          </div>
                          {serviceMode === "panggilan" && (
                            <div className="text-[10px] font-bold text-[#ff8c1a]">
                              + {formatRupiah(srv.home_service_fee)} transport
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              )}
            </div>
          </div>

          {/* Right: Booking Form */}
          <form
            onSubmit={handleSubmit}
            className="card-soft rounded-3xl p-5 space-y-4 lg:col-span-6 h-fit"
          >
            <h2 className="text-base font-black text-[#0b3970]">
              3. Detail Hewan & Jadwal
            </h2>

            {pets.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-500">
                  Pilih cepat dari Hewanku:
                </span>
                <div className="flex flex-wrap gap-2">
                  {pets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectSavedPet(p)}
                      className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-[#0b3970] hover:bg-sky-100"
                    >
                      {p.name} ({getSpeciesLabel(p.species)})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Nama Hewan *
                <input
                  required
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="Contoh: Mochi"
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

              <label className="space-y-1 text-xs font-bold text-slate-700">
                Nama Pemilik *
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-slate-700">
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

              <label className="space-y-1 text-xs font-bold text-slate-700">
                Tanggal *
                <input
                  required
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>

              <label className="space-y-1 text-xs font-bold text-slate-700">
                Jam *
                <select
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                >
                  {["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"].map((t) => (
                    <option key={t} value={t}>
                      {t} WIB
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {serviceMode === "panggilan" && (
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Alamat Lengkap (untuk Home Service) *
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jalan, No. Rumah, Patokan..."
                  className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>
            )}

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Catatan Khusus (opsional)
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Alergi sampo, sifat hewan, permintaan potong bulu..."
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-medium outline-none focus:border-[#0088ee]"
              />
            </label>

            {/* Summary */}
            <div className="rounded-2xl border border-sky-200 bg-[#eaf6ff] p-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-600">Estimasi Total</div>
                <div className="text-[11px] text-slate-500">
                  {selectedService?.name} •{" "}
                  {serviceMode === "panggilan" ? "Home Service" : "Di Toko"}
                </div>
              </div>
              <div className="text-xl font-black text-[#0b3970]">
                {formatRupiah(totalPrice)}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-orange w-full rounded-2xl py-3.5 text-sm disabled:opacity-60"
            >
              {submitting ? "Menyimpan..." : "Konfirmasi Booking Grooming"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
