import Link from "next/link";
import {
  Scissors,
  Hotel,
  Stethoscope,
  ShoppingBag,
  ArrowRight,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { SPECIES_OPTIONS, buildWhatsAppLink } from "@/lib/utils";

const MAIN_SERVICES = [
  {
    href: "/grooming",
    title: "Grooming & Panggilan",
    subtitle: "Di toko atau datang ke rumah",
    desc: "Mandi wangi, potong kuku, treatment kutu/jamur, hingga perawatan hewan eksotis.",
    badge: "Bisa Panggilan!",
    icon: Scissors,
    gradient: "from-[#0099ff] to-[#0072d6]",
    badgeClass: "bg-orange-100 text-orange-700",
  },
  {
    href: "/hotel",
    title: "Pet Hotel",
    subtitle: "Penitipan aman & nyaman",
    desc: "Ruangan ber-AC bersih, jadwal makan teratur, area main, dan laporan foto harian.",
    badge: "Update Harian",
    icon: Hotel,
    gradient: "from-[#0b3970] to-[#1a5ba8]",
    badgeClass: "bg-sky-100 text-sky-700",
  },
  {
    href: "/kesehatan",
    title: "Pemeriksaan Kesehatan",
    subtitle: "Cek umum, vaksin & home visit",
    desc: "Konsultasi dokter, vaksinasi rutin, obat cacing/kutu, dan catatan rekam medis.",
    badge: "Semua Hewan",
    icon: Stethoscope,
    gradient: "from-[#ff9f33] to-[#f27405]",
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "/shop",
    title: "Pet Shop",
    subtitle: "Pakan, vitamin & aksesoris",
    desc: "Produk pilihan untuk kucing, anjing, sugar glider, musang/ferret, dan lainnya.",
    badge: "Pesan Cepat",
    icon: ShoppingBag,
    gradient: "from-[#0ea5e9] to-[#0284c7]",
    badgeClass: "bg-indigo-100 text-indigo-700",
  },
];

export default function HomePage() {
  const waHref = buildWhatsAppLink(
    "Halo G.A Petshop! Saya ingin bertanya tentang layanan Grooming/Pet Hotel/Pemeriksaan Kesehatan."
  );

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="card-soft relative overflow-hidden rounded-3xl p-6 md:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full bg-orange-200/40 blur-3xl" />

        <div className="relative grid items-center gap-8 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-extrabold text-[#e87500]">
              <Sparkles className="h-3.5 w-3.5" />
              MENERIMA PANGGILAN • SEGALA JENIS HEWAN
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight text-[#0b3970] md:text-5xl">
              Perawatan Terbaik untuk{" "}
              <span className="text-[#0088ee]">Anabul</span> &{" "}
              <span className="text-[#ff8c1a]">Hewan Eksotis</span> Anda
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-600 md:text-base">
              <strong>G.A Petshop</strong> melayani <strong>Pet Shop</strong>,{" "}
              <strong>Pet Hotel</strong>, <strong>Grooming di toko & panggilan ke rumah</strong>,
              serta <strong>Pemeriksaan Kesehatan</strong> untuk kucing, anjing, sugar glider,
              musang/ferret, kelinci, hamster, dan lainnya.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/grooming"
                className="btn-orange inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm"
              >
                <Scissors className="h-4 w-4" />
                Booking Grooming
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/hotel"
                className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm"
              >
                <Hotel className="h-4 w-4" />
                Pesan Pet Hotel
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
              >
                <PhoneCall className="h-4 w-4" />
                Chat WhatsApp
              </a>
            </div>
          </div>

          <div className="flex justify-center md:col-span-5">
            <div className="relative rounded-3xl bg-white p-3 shadow-xl ring-4 ring-sky-100">
              <img
                src="/images/ga-petshop-logo.jpg"
                alt="G.A Petshop — Pet Hotel, Grooming, Menerima Panggilan Segala Jenis Hewan, Pemeriksaan Kesehatan"
                className="h-64 w-64 rounded-2xl object-cover md:h-80 md:w-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Services Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-black text-[#0b3970] md:text-2xl">
              Layanan Utama G.A Petshop
            </h2>
            <p className="text-sm text-slate-600">
              Pilih layanan yang sesuai kebutuhan hewan kesayangan Anda
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MAIN_SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <Link
                key={srv.href}
                href={srv.href}
                className="card-soft group flex flex-col rounded-3xl p-5 transition hover:-translate-y-1 hover:border-sky-300"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${srv.gradient} text-white shadow-md`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${srv.badgeClass}`}
                  >
                    {srv.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-black text-[#0b3970] group-hover:text-[#0088ee]">
                  {srv.title}
                </h3>
                <p className="text-xs font-bold text-[#ff8c1a]">{srv.subtitle}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">
                  {srv.desc}
                </p>

                <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#0088ee]">
                  Buka Layanan
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Segala Jenis Hewan */}
      <section className="card-soft rounded-3xl p-6">
        <div className="mb-4 text-center md:text-left">
          <h2 className="text-xl font-black text-[#0b3970]">
            Melayani Segala Jenis Hewan
          </h2>
          <p className="text-sm text-slate-600">
            Tim terlatih menangani hewan peliharaan rumahan hingga hewan eksotis dengan penuh kasih sayang.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
          {SPECIES_OPTIONS.map((sp) => (
            <div
              key={sp.key}
              className="flex flex-col items-center justify-center rounded-2xl border border-sky-100 bg-[#f4faff] px-2 py-4 text-center transition hover:border-sky-300 hover:bg-white"
            >
              <span className="text-3xl">{sp.emoji}</span>
              <span className="mt-2 text-xs font-extrabold text-[#0b3970]">
                {sp.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Highlights / Trust Row */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="card-soft flex items-start gap-3.5 rounded-2xl p-4">
          <div className="rounded-xl bg-sky-100 p-2.5 text-[#0088ee]">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#0b3970]">
              Grooming Panggilan ke Rumah
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Praktis tanpa membuat hewan stres di perjalanan. Tim membawa peralatan lengkap & steril.
            </p>
          </div>
        </div>

        <div className="card-soft flex items-start gap-3.5 rounded-2xl p-4">
          <div className="rounded-xl bg-orange-100 p-2.5 text-[#f27405]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#0b3970]">
              Laporan Harian Pet Hotel
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Pantau nafsu makan, mood, dan aktivitas harian hewan selama menginap di G.A Petshop.
            </p>
          </div>
        </div>

        <div className="card-soft flex items-start gap-3.5 rounded-2xl p-4">
          <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-[#0b3970]">
              Pemeriksaan Kesehatan & Rekam Medis
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Jadwal vaksin, pemeriksaan rutin, dan riwayat kesehatan tersimpan rapi per hewan.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
