"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Stethoscope,
  CheckCircle2,
  PhoneCall,
  ClipboardPlus,
  AlertTriangle,
} from "lucide-react";
import { createBooking, getHealthRecords, getServices } from "@/lib/data-store";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { HealthRecord, ServicePackage, SpeciesKey } from "@/lib/types";
import {
  SPECIES_OPTIONS,
  buildWhatsAppLink,
  cn,
  formatDateID,
  formatRupiah,
  getSpeciesLabel,
} from "@/lib/utils";

export default function KesehatanPage() {
  const [services, setServices] = useState<ServicePackage[]>([]);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [serviceMode, setServiceMode] = useState<"toko" | "panggilan">("toko");
  const [symptomLevel, setSymptomLevel] = useState<"ringan" | "sedang" | "darurat">("ringan");
  const [petName, setPetName] = useState("");
  const [species, setSpecies] = useState<SpeciesKey>("kucing");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [scheduledDate, setScheduledDate] = useState("2026-12-24");
  const [scheduledTime, setScheduledTime] = useState("11:00");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ id: string; waUrl: string } | null>(null);

  useEffect(() => {
    Promise.all([getServices("kesehatan"), getHealthRecords()])
      .then(([serviceData, recordData]) => {
        setServices(serviceData);
        if (serviceData.length > 0) setSelectedServiceId(serviceData[0].id);
        setRecords(recordData);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    setSubmitting(true);
    try {
      const booking = await createBooking({
        customer_name: customerName,
        customer_phone: customerPhone,
        booking_type: "kesehatan",
        service_mode: serviceMode,
        pet_name: petName,
        pet_species: species,
        package_name: selectedService.name,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        address: serviceMode === "panggilan" ? address : "Klinik/Toko G.A Petshop",
        symptom_level: symptomLevel,
        notes,
        total_price: totalPrice,
      });

      const waUrl = buildWhatsAppLink(
        `Halo G.A Petshop! Saya ingin jadwal Pemeriksaan Kesehatan:\n` +
          `• ID: ${booking.id}\n` +
          `• Pemilik: ${customerName} (${customerPhone})\n` +
          `• Hewan: ${petName} (${getSpeciesLabel(species)})\n` +
          `• Layanan: ${selectedService.name}\n` +
          `• Tingkat Gejala: ${symptomLevel.toUpperCase()}\n` +
          `• Mode: ${serviceMode === "panggilan" ? "Home Visit Dokter" : "Datang ke Toko"}\n` +
          `• Jadwal: ${scheduledDate} jam ${scheduledTime}\n` +
          `• Keluhan: ${notes || "-"}`
      );
      setResult({ id: booking.id, waUrl });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card-soft rounded-3xl bg-gradient-to-r from-[#ff8c1a] to-[#e85d04] p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold">
              <Stethoscope className="h-3.5 w-3.5" />
              CEK KESEHATAN • VAKSIN • HOME VISIT
            </span>
            <h1 className="text-2xl font-black md:text-3xl">
              Pemeriksaan Kesehatan
            </h1>
            <p className="text-sm text-orange-50">
              Deteksi dini, vaksinasi rutin, obat anti-parasit, dan konsultasi untuk segala jenis hewan.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 p-3 backdrop-blur">
            <Stethoscope className="h-9 w-9 text-white" />
          </div>
        </div>
      </div>

      {result ? (
        <div className="card-soft rounded-3xl border-emerald-200 bg-emerald-50/80 p-6 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h2 className="text-xl font-black text-emerald-900">
            Jadwal Pemeriksaan Tercatat!
          </h2>
          <p className="text-sm text-emerald-800">
            Kode booking: <strong className="font-mono">{result.id}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={result.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-orange inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm"
            >
              <PhoneCall className="h-4 w-4" />
              Hubungi Tim Kesehatan via WA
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
              Buat Jadwal Lain
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="card-soft rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-black text-[#0b3970]">
                Pilih Layanan Kesehatan
              </h2>
              {loading ? (
                <LoadingSpinner compact label="Memuat layanan kesehatan..." />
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
                          ? "border-[#ff8c1a] bg-orange-50/70"
                          : "border-sky-100 bg-white hover:border-sky-200"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-black text-[#0b3970]">
                            {srv.name}
                          </div>
                          <p className="mt-1 text-xs text-slate-600">{srv.description}</p>
                        </div>
                        <div className="text-right shrink-0 text-sm font-black text-[#e87500]">
                          {formatRupiah(srv.base_price)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              )}
            </div>

            {/* Medical Records */}
            <div className="card-soft rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ClipboardPlus className="h-5 w-5 text-[#0088ee]" />
                <h2 className="text-base font-black text-[#0b3970]">
                  Rekam Medis Terbaru
                </h2>
              </div>
              {loading ? (
                <LoadingSpinner compact label="Memuat rekam medis..." />
              ) : records.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada catatan medis.</p>
              ) : (
                <div className="space-y-2.5">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="rounded-2xl border border-sky-100 bg-[#f4faff] p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-[#0b3970]">
                          {rec.pet_name} ({getSpeciesLabel(rec.species)})
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">
                          {formatDateID(rec.visit_date)}
                        </span>
                      </div>
                      <p className="text-slate-700">
                        <strong>Hasil:</strong> {rec.diagnosis}
                      </p>
                      <p className="text-slate-700">
                        <strong>Tindakan:</strong> {rec.treatment}
                      </p>
                      {rec.next_control_date && (
                        <p className="font-bold text-[#0088ee]">
                          Kontrol berikutnya: {formatDateID(rec.next_control_date)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="card-soft rounded-3xl p-5 space-y-4 lg:col-span-6 h-fit"
          >
            <h2 className="text-base font-black text-[#0b3970]">
              Form Jadwal & Keluhan Awal
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setServiceMode("toko")}
                className={cn(
                  "rounded-xl border-2 py-2.5 text-xs font-extrabold transition",
                  serviceMode === "toko"
                    ? "border-[#0088ee] bg-sky-50 text-[#0b3970]"
                    : "border-sky-100 bg-white text-slate-500"
                )}
              >
                Datang ke Toko
              </button>
              <button
                type="button"
                onClick={() => setServiceMode("panggilan")}
                className={cn(
                  "rounded-xl border-2 py-2.5 text-xs font-extrabold transition",
                  serviceMode === "panggilan"
                    ? "border-[#ff8c1a] bg-orange-50 text-[#0b3970]"
                    : "border-sky-100 bg-white text-slate-500"
                )}
              >
                Home Visit ke Rumah
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700">Tingkat Kondisi / Gejala</span>
              <div className="grid grid-cols-3 gap-2">
                {(["ringan", "sedang", "darurat"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSymptomLevel(lvl)}
                    className={cn(
                      "rounded-xl border-2 py-2 text-xs font-extrabold capitalize transition",
                      symptomLevel === lvl
                        ? lvl === "darurat"
                          ? "border-rose-500 bg-rose-50 text-rose-700"
                          : lvl === "sedang"
                          ? "border-amber-500 bg-amber-50 text-amber-800"
                          : "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-500"
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              {symptomLevel === "darurat" && (
                <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-bold text-rose-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Untuk kondisi darurat, segera konfirmasi via WhatsApp setelah submit.
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Nama Hewan *
                <input
                  required
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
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
                <input
                  required
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>
            </div>

            {serviceMode === "panggilan" && (
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Alamat Home Visit *
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-medium outline-none focus:border-[#0088ee]"
                />
              </label>
            )}

            <label className="block space-y-1 text-xs font-bold text-slate-700">
              Keluhan / Gejala
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: tidak mau makan sejak kemarin, bersin, jadwal vaksin lanjutan..."
                className="w-full rounded-xl border border-sky-200 px-3 py-2 text-sm font-medium outline-none focus:border-[#0088ee]"
              />
            </label>

            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4 flex items-center justify-between">
              <div className="text-xs font-bold text-slate-600">
                Estimasi Biaya Pemeriksaan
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
              {submitting ? "Menyimpan..." : "Buat Jadwal Pemeriksaan"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
