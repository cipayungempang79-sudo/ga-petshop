"use client";

import { Check, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const BOOKING_STEPS = [
  { key: "menunggu", label: "Menunggu" },
  { key: "dikonfirmasi", label: "Dikonfirmasi" },
  { key: "diproses", label: "Diproses" },
  { key: "selesai", label: "Selesai" },
] as const;

const ORDER_STEPS = [
  { key: "menunggu", label: "Menunggu" },
  { key: "dikonfirmasi", label: "Dikonfirmasi" },
  { key: "dikirim", label: "Dikirim" },
  { key: "selesai", label: "Selesai" },
] as const;

interface StatusTrackerProps {
  status: string;
  type: "booking" | "order";
}

export function StatusTracker({ status, type }: StatusTrackerProps) {
  if (status === "dibatalkan") {
    return (
      <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700">
        <XCircle className="h-3.5 w-3.5" />
        Pesanan Dibatalkan
      </div>
    );
  }

  const steps = type === "order" ? ORDER_STEPS : BOOKING_STEPS;
  const activeIdx = Math.max(
    0,
    steps.findIndex((s) => s.key === status)
  );

  return (
    <div className="mt-3 pt-3 border-t border-sky-100/80">
      <div className="grid grid-cols-4 gap-1.5">
        {steps.map((step, idx) => {
          const isCompleted = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <div key={step.key} className="flex flex-col items-center gap-1 text-center">
              <div className="relative flex w-full items-center justify-center">
                {idx > 0 && (
                  <div
                    className={cn(
                      "absolute right-1/2 top-1/2 h-0.5 w-full -translate-y-1/2",
                      idx <= activeIdx ? "bg-[#0088ee]" : "bg-sky-100"
                    )}
                  />
                )}
                <div
                  className={cn(
                    "relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-black transition",
                    isCompleted
                      ? "border-[#0088ee] bg-[#0088ee] text-white"
                      : isCurrent
                      ? "border-[#ff8c1a] bg-orange-50 text-[#e87500] ring-2 ring-orange-200"
                      : "border-sky-200 bg-white text-slate-400"
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
              </div>
              <span
                className={cn(
                  "text-[10px] leading-tight",
                  isCurrent
                    ? "font-black text-[#e87500]"
                    : isCompleted
                    ? "font-bold text-[#0088ee]"
                    : "font-semibold text-slate-400"
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
