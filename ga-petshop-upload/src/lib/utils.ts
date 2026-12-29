export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getWhatsAppNumber(): string {
  return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6281234567890";
}

export function buildWhatsAppLink(message: string): string {
  const phone = getWhatsAppNumber().replace(/[^0-9]/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatDateID(dateStr: string): string {
  if (!dateStr) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function formatDateTimeID(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Jakarta",
      }).format(new Date(dateStr)) + " WIB"
    );
  } catch {
    return dateStr;
  }
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const SPECIES_OPTIONS = [
  { key: "kucing", label: "Kucing", emoji: "🐱" },
  { key: "anjing", label: "Anjing", emoji: "🐶" },
  { key: "sugar_glider", label: "Sugar Glider", emoji: "🐿️" },
  { key: "musang_ferret", label: "Musang / Ferret", emoji: "🦦" },
  { key: "kelinci_hamster", label: "Kelinci / Hamster", emoji: "🐹" },
  { key: "burung_eksotis", label: "Burung & Eksotis", emoji: "🦜" },
  { key: "lainnya", label: "Hewan Lainnya", emoji: "🐾" },
] as const;

export function getSpeciesLabel(key: string): string {
  const found = SPECIES_OPTIONS.find((s) => s.key === key);
  return found ? `${found.emoji} ${found.label}` : key;
}

export const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  menunggu: { label: "Menunggu", className: "bg-amber-100 text-amber-800 border-amber-200" },
  dikonfirmasi: { label: "Dikonfirmasi", className: "bg-sky-100 text-sky-800 border-sky-200" },
  diproses: { label: "Diproses", className: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  dikirim: { label: "Dikirim", className: "bg-purple-100 text-purple-800 border-purple-200" },
  selesai: { label: "Selesai", className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  dibatalkan: { label: "Dibatalkan", className: "bg-rose-100 text-rose-800 border-rose-200" },
};
