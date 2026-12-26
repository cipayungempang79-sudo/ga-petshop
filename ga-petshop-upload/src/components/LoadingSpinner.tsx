"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

export function LoadingSpinner({
  label = "Memuat data...",
  compact = false,
  className,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-2.5 text-center",
        compact ? "py-6" : "py-12",
        className
      )}
    >
      <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eaf6ff] text-[#0088ee] shadow-sm ring-1 ring-sky-200/70">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-xs font-bold text-[#0b3970]">{label}</p>
    </div>
  );
}
