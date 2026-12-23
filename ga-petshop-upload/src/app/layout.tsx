import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { PwaRegistrar } from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "G.A Petshop — Pet Hotel, Grooming & Kesehatan Hewan",
  description:
    "Layanan pet care lengkap: Pet Shop, Pet Hotel, Grooming & Menerima Panggilan segala jenis hewan, serta Pemeriksaan Kesehatan.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.jpg",
    apple: "/icons/icon-192.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "G.A Petshop",
  },
};

export const viewport: Viewport = {
  themeColor: "#0088ee",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <AppShell>{children}</AppShell>
        <PwaRegistrar />
      </body>
    </html>
  );
}
