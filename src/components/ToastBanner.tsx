"use client";

import React from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { usePortionWise } from "@/context/PortionWiseContext";

export function ToastBanner() {
  const { toast, dismissToast } = usePortionWise();

  if (!toast) return null;

  const isSuccess = toast.tone === "success";

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-fade-up"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg border ${
          isSuccess
            ? "bg-[#282C3F] text-white border-[#239B69]/40"
            : "bg-white text-[#282C3F] border-[#E9E6E1]"
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#239B69]" />
        ) : (
          <Info className="h-5 w-5 shrink-0 text-[#FC8019]" />
        )}
        <p className="text-sm font-medium flex-1 leading-snug">{toast.text}</p>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className={`p-1 rounded-lg transition-colors ${
            isSuccess
              ? "text-white/70 hover:text-white hover:bg-white/10"
              : "text-[#686B78] hover:text-[#282C3F] hover:bg-[#FFF9F4]"
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
