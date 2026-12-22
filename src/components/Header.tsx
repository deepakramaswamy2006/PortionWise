"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MapPin, Search, ShoppingBag, X } from "lucide-react";
import { DEMO_DELIVERY_LOCATION } from "@/lib/data";
import { usePortionWise } from "@/context/PortionWiseContext";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    totalItemsCount,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
  } = usePortionWise();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && pathname !== "/" && pathname !== "/menu") {
      router.push("/menu");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/menu") {
      router.push("/menu");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EFECE8]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Left: Original PortionWise wordmark + Delivery location */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <Link
              href="/"
              onClick={() => {
                setSelectedCategory("All");
              }}
              className="flex items-center gap-2 shrink-0 group"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC8019] text-white font-bold text-base tracking-tight shadow-sm transition-transform group-hover:scale-[1.03]">
                PW
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-lg font-extrabold tracking-tight text-[#282C3F]">
                  Portion<span className="text-[#FC8019]">Wise</span>
                </span>
                <span className="text-[10px] font-medium text-[#686B78] hidden sm:inline">
                  Smart Meal Quantities
                </span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1.5 rounded-full bg-[#FFF9F4] border border-[#F3E7DA] px-3 py-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5 text-[#FC8019] shrink-0" />
              <span className="font-semibold text-[#282C3F] truncate max-w-[185px]">
                {DEMO_DELIVERY_LOCATION}
              </span>
            </div>
          </div>

          {/* Center: Search input (Desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden sm:flex flex-1 max-w-sm items-center relative"
          >
            <Search className="h-4 w-4 text-[#686B78] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search biryani, starters, raita..."
              aria-label="Search dishes"
              className="w-full rounded-xl border border-[#E9E6E1] bg-[#FFF9F4]/60 pl-10 pr-8 py-2 text-sm text-[#282C3F] placeholder:text-[#686B78] focus:border-[#FC8019] focus:bg-white focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 text-[#686B78] hover:text-[#282C3F]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Right: Demo indicator + Cart CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <span className="hidden lg:inline-flex items-center rounded-full bg-[#FFF0E2] px-2.5 py-1 text-[11px] font-semibold text-[#D96508] border border-[#FC8019]/20">
              Team Andromeda Demo
            </span>

            <Link
              href="/cart"
              className="relative inline-flex items-center gap-2 rounded-xl bg-[#282C3F] hover:bg-[#1e2130] px-3.5 py-2 text-sm font-semibold text-white transition-colors shadow-sm"
              aria-label={`View cart with ${totalItemsCount} items`}
            >
              <ShoppingBag className="h-4 w-4 text-[#FC8019]" />
              <span className="hidden xs:inline sm:inline">Cart</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FC8019] px-1.5 text-xs font-bold text-white">
                {totalItemsCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile sub-row: location + search */}
        <div className="flex sm:hidden flex-col gap-2 pb-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[#282C3F] font-medium">
              <MapPin className="h-3.5 w-3.5 text-[#FC8019] shrink-0" />
              <span>{DEMO_DELIVERY_LOCATION}</span>
            </div>
            <span className="rounded-full bg-[#FFF0E2] px-2 py-0.5 text-[10px] font-semibold text-[#D96508]">
              Team Andromeda Demo
            </span>
          </div>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="h-4 w-4 text-[#686B78] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search biryani, starters, raita..."
              aria-label="Search dishes"
              className="w-full rounded-xl border border-[#E9E6E1] bg-[#FFF9F4]/80 pl-9 pr-8 py-1.5 text-sm text-[#282C3F] placeholder:text-[#686B78] focus:border-[#FC8019] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 text-[#686B78] hover:text-[#282C3F]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      </div>
    </header>
  );
}
