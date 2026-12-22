import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#EFECE8] bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#686B78]">
        <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left">
          <span className="font-semibold text-[#282C3F]">
            PortionWise · Proposed by Team ANDROMEDA
          </span>
          <span className="hidden sm:inline text-[#D4CFC7]">•</span>
          <span>Right portions. Less waste. Better ordering.</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="rounded-full bg-[#FFF9F4] border border-[#EFECE8] px-3 py-1 text-[11px] font-medium text-[#686B78]">
            Independent hackathon prototype · Demonstration data
          </span>
          <Link
            href="/menu"
            className="hidden sm:inline font-medium text-[#FC8019] hover:underline"
          >
            Menu
          </Link>
        </div>
      </div>
    </footer>
  );
}
