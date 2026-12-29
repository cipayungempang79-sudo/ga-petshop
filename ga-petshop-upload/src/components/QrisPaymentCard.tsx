"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Copy,
  Check,
  Upload,
  ImageIcon,
  QrCode,
  ShieldAlert,
} from "lucide-react";
import { formatDateTimeID, formatRupiah } from "@/lib/utils";
import { uploadProofFileToStorage } from "@/lib/data-store";

async function compressImageToJpeg(
  file: File,
  maxWidth = 1000,
  quality = 0.78
): Promise<{ blob: Blob; dataUrl: string; sizeKb: number }> {
  const imgUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca gambar."));
      el.src = imgUrl;
    });

    const scale = Math.min(1, maxWidth / img.width);
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia.");
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Gagal kompres gambar."))),
        "image/jpeg",
        quality
      );
    });

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    return {
      blob,
      dataUrl,
      sizeKb: Math.max(1, Math.round(blob.size / 1024)),
    };
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

interface QrisPaymentCardProps {
  orderId: string;
  subtotal: number;
  uniqueCode: number;
  totalAmount: number;
  createdAt?: string | null;
  paymentUploadedAt?: string | null;
  paidAt?: string | null;
  existingProofUrl?: string | null;
  onProofUploaded?: (proofUrl: string) => void;
}

export function QrisPaymentCard({
  orderId,
  subtotal,
  uniqueCode,
  totalAmount,
  createdAt,
  paymentUploadedAt,
  paidAt,
  existingProofUrl,
  onProofUploaded,
}: QrisPaymentCardProps) {
  const [copied, setCopied] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(existingProofUrl ?? "");
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [compressedSizeKb, setCompressedSizeKb] = useState<number | null>(null);
  const [uploadedAtState, setUploadedAtState] = useState<string | null>(
    paymentUploadedAt ?? null
  );
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(Boolean(existingProofUrl));
  const [errorMsg, setErrorMsg] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(totalAmount));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg("Gagal menyalin nominal. Silakan catat manual.");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Mohon pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("Ukuran file maksimal 10 MB.");
      return;
    }

    try {
      const { blob, dataUrl, sizeKb } = await compressImageToJpeg(file);
      setCompressedBlob(blob);
      setCompressedSizeKb(sizeKb);
      setPreviewUrl(dataUrl);
      setUploaded(false);
    } catch {
      setErrorMsg("Gagal memproses gambar. Coba pilih gambar lain.");
    }
  };

  const handleUploadProof = async () => {
    if (!previewUrl) {
      setErrorMsg("Pilih gambar bukti pembayaran terlebih dahulu.");
      return;
    }
    setUploading(true);
    setErrorMsg("");
    try {
      const blobToUpload = compressedBlob;
      if (blobToUpload) {
        const res = await uploadProofFileToStorage(orderId, blobToUpload, previewUrl);
        setPreviewUrl(res.url);
        setUploadedAtState(res.uploadedAt);
        setUploaded(true);
        onProofUploaded?.(res.url);
      } else {
        setErrorMsg("Pilih ulang gambar bukti pembayaran.");
      }
    } catch {
      setErrorMsg("Gagal mengunggah bukti. Coba lagi atau kirim via WhatsApp.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card-soft rounded-3xl border-2 border-sky-200 bg-white p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b3970] text-white">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-[#0b3970]">
              Pembayaran QRIS (Kirim Kurir)
            </h3>
            <p className="text-xs text-slate-500">
              Order ID: <span className="font-mono font-bold">#{orderId.slice(0, 8)}</span>
              {createdAt && (
                <span> • Dibuat: <strong>{formatDateTimeID(createdAt)}</strong></span>
              )}
            </p>
            {(uploadedAtState || paidAt) && (
              <p className="text-[11px] text-slate-500 mt-0.5">
                {uploadedAtState && (
                  <span>Bukti diunggah: <strong>{formatDateTimeID(uploadedAtState)}</strong></span>
                )}
                {uploadedAtState && paidAt && " • "}
                {paidAt && (
                  <span className="text-emerald-700">
                    Lunas: <strong>{formatDateTimeID(paidAt)}</strong>
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold text-amber-800 uppercase">
          <ShieldAlert className="h-3 w-3" />
          QRIS Dummy / Simulasi
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-12 md:items-start">
        {/* Dummy QRIS Visual */}
        <div className="md:col-span-5 flex flex-col items-center rounded-2xl border border-sky-100 bg-[#f4faff] p-4 text-center">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-xs font-black tracking-widest text-[#e11d48]">QRIS</span>
            <span className="text-[10px] font-bold text-slate-500">G.A PETSHOP</span>
          </div>

          <div className="rounded-2xl border-2 border-[#0b3970] bg-white p-3 shadow-sm">
            {/* Crisp dummy QR pattern SVG */}
            <svg
              viewBox="0 0 120 120"
              className="h-44 w-44"
              role="img"
              aria-label="Kode QRIS Dummy G.A Petshop"
            >
              <rect width="120" height="120" fill="#ffffff" />
              {/* Top-left finder */}
              <rect x="6" y="6" width="32" height="32" rx="3" fill="#0b3970" />
              <rect x="11" y="11" width="22" height="22" rx="2" fill="#ffffff" />
              <rect x="16" y="16" width="12" height="12" rx="1" fill="#0b3970" />
              {/* Top-right finder */}
              <rect x="82" y="6" width="32" height="32" rx="3" fill="#0b3970" />
              <rect x="87" y="11" width="22" height="22" rx="2" fill="#ffffff" />
              <rect x="92" y="16" width="12" height="12" rx="1" fill="#0b3970" />
              {/* Bottom-left finder */}
              <rect x="6" y="82" width="32" height="32" rx="3" fill="#0b3970" />
              <rect x="11" y="87" width="22" height="22" rx="2" fill="#ffffff" />
              <rect x="16" y="92" width="12" height="12" rx="1" fill="#0b3970" />
              {/* Data modules */}
              {[
                [46, 8], [56, 8], [66, 8], [46, 18], [66, 18], [56, 28], [72, 28],
                [8, 46], [18, 46], [30, 46], [46, 46], [62, 46], [74, 46], [86, 46], [102, 46],
                [14, 58], [28, 58], [42, 58], [78, 58], [94, 58], [106, 58],
                [8, 70], [22, 70], [34, 70], [50, 70], [64, 70], [82, 70], [98, 70],
                [46, 86], [58, 86], [72, 86], [86, 86], [104, 86],
                [52, 98], [66, 98], [80, 98], [94, 98], [108, 98],
                [46, 108], [60, 108], [74, 108], [88, 108],
              ].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="7" height="7" rx="1" fill="#0b3970" />
              ))}
              {/* Center badge */}
              <rect x="47" y="47" width="26" height="26" rx="5" fill="#0088ee" />
              <text
                x="60"
                y="63"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="9"
                fontWeight="900"
              >
                G.A
              </text>
            </svg>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-500">
            Scan menggunakan m-Banking / e-Wallet (hanya simulasi/dummy)
          </p>
        </div>

        {/* Amount & Upload Proof */}
        <div className="md:col-span-7 space-y-4">
          <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 space-y-2">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Subtotal Produk</span>
              <span className="font-bold">{formatRupiah(subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#e87500]">
              <span>Kode Unik (3 digit terakhir)</span>
              <span className="font-extrabold">+ {formatRupiah(uniqueCode)}</span>
            </div>
            <div className="border-t border-orange-200 pt-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-slate-600">
                  Total Transfer Tepat
                </div>
                <div className="text-2xl font-black text-[#0b3970]">
                  {formatRupiah(totalAmount)}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orange-300 bg-white px-3 py-2 text-xs font-extrabold text-[#e87500] hover:bg-orange-100"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Nominal
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] font-semibold text-orange-800">
              Mohon transfer tepat sampai 3 digit terakhir agar pembayaran mudah diverifikasi.
            </p>
          </div>

          {/* Upload Bukti Pembayaran */}
          <div className="rounded-2xl border border-sky-200 bg-[#f9fcff] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#0b3970]">
                Upload Bukti Pembayaran
              </h4>
              {uploaded && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Terkirim
                </span>
              )}
            </div>

            {previewUrl ? (
              <div className="flex items-center gap-3 rounded-xl border border-sky-100 bg-white p-2.5">
                <img
                  src={previewUrl}
                  alt="Preview bukti pembayaran"
                  className="h-16 w-16 rounded-lg object-cover border border-sky-100"
                />
                <div className="min-w-0 flex-1 text-xs">
                  <p className="font-bold text-[#0b3970]">
                    {uploaded
                      ? "Bukti pembayaran sudah terkirim!"
                      : "Gambar siap diunggah."}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {uploaded
                      ? "Menunggu verifikasi dari admin G.A Petshop."
                      : `Terkompresi otomatis${compressedSizeKb ? ` (${compressedSizeKb} KB)` : ""}. Klik tombol di bawah untuk unggah.`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ImageIcon className="h-4 w-4 text-sky-400" />
                <span>JPG/PNG/WebP — otomatis dikompres ringan (±50–120 KB).</span>
              </div>
            )}

            {errorMsg && (
              <p className="text-xs font-bold text-rose-600">{errorMsg}</p>
            )}

            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0b3970] hover:bg-sky-50">
                <Upload className="h-3.5 w-3.5 text-[#0088ee]" />
                {previewUrl ? "Ganti Gambar" : "Pilih Bukti Transfer"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {previewUrl && !uploaded && (
                <button
                  type="button"
                  onClick={handleUploadProof}
                  disabled={uploading}
                  className="btn-orange inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {uploading ? "Mengunggah..." : "Kirim Bukti Pembayaran"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
