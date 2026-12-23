"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Scissors,
  Hotel,
  Stethoscope,
  ShoppingBag,
  PawPrint,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/grooming", label: "Grooming", icon: Scissors },
  { href: "/hotel", label: "Hotel", icon: Hotel },
  { href: "/kesehatan", label: "Kesehatan", icon: Stethoscope },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/pets", label: "Hewanku", icon: PawPrint },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const connected = isSupabaseConfigured();

  return (
    <div className="min-h-screen flex flex-col paw-bg">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-sky-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2.5 group">
            <img
              src="/images/ga-petshop-logo.jpg"
              alt="Logo G.A Petshop"
              className="h-10 w-10 rounded-xl object-cover shadow-sm ring-2 ring-sky-200 transition group-hover:scale-105"
            />
            <div className="leading-tight">
              <div className="text-base font-black tracking-tight text-[#0b3970]">
                G.A <span className="text-[#0088ee]">PETSHOP</span>
              </div>
              <div className="text-[10px] font-bold tracking-wider text-[#ff8c1a] uppercase">
                Pet Hotel • Grooming
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition",
                    active
                      ? "bg-[#eaf6ff] text-[#0088ee]"
                      : "text-slate-600 hover:bg-sky-50 hover:text-[#0b3970]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border",
                connected
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-sky-50 text-sky-700 border-sky-200"
              )}
              title={
                connected
                  ? "Terhubung ke Supabase"
                  : "Mode Demo aktif (localStorage). Isi .env.local untuk koneksi Supabase."
              }
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  connected ? "bg-emerald-500" : "bg-sky-500"
                )}
              />
              {connected ? "Supabase Aktif" : "Mode Demo"}
            </span>
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition",
                pathname === "/admin"
                  ? "border-[#0b3970] bg-[#0b3970] text-white"
                  : "border-sky-200 bg-white text-[#0b3970] hover:bg-sky-50"
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 md:pb-12">
        {children}
      </main>

      {/* Footer Desktop */}
      <footer className="hidden border-t border-sky-100 bg-white/80 py-6 text-center text-xs text-slate-500 md:block">
        <p className="font-semibold text-[#0b3970]">
          G.A Petshop — Pet Hotel • Grooming Panggilan • Segala Jenis Hewan • Pemeriksaan Kesehatan
        </p>
        <p className="mt-1">
          Aplikasi Web PWA • Next.js + Supabase • Siap Deploy Gratis di Vercel / Cloudflare Pages
        </p>
      </footer>

      {/* Bottom Navigation Mobile (PWA Feel) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-sky-200/80 bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-6 px-1 py-1.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition",
                  active ? "bg-[#eaf6ff] text-[#0088ee]" : "text-slate-500"
                )}
              >
                <Icon className={cn("h-4 w-4", active && "text-[#0088ee]")} />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
