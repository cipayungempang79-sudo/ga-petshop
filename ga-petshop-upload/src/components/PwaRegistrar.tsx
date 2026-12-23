"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaRegistrar() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-md md:bottom-6 md:left-auto md:right-6">
      <div className="card-soft flex items-center gap-3 rounded-2xl border-sky-300 bg-white/95 p-3.5 shadow-xl backdrop-blur">
        <img
          src="/icons/icon-192.jpg"
          alt="G.A Petshop"
          className="h-11 w-11 rounded-xl object-cover shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-[#0b3970]">
            Install G.A Petshop
          </p>
          <p className="truncate text-xs text-slate-600">
            Akses lebih cepat seperti aplikasi native
          </p>
        </div>
        <button
          onClick={handleInstall}
          className="btn-orange flex items-center gap-1 rounded-xl px-3 py-2 text-xs"
        >
          <Download className="h-3.5 w-3.5" />
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Tutup banner install"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
