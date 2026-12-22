"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Edit3,
  Flame,
  Info,
  ShoppingBag,
  Star,
  Users,
} from "lucide-react";
import { FOOD_CATEGORIES, HUNGER_LEVELS } from "@/lib/data";
import { formatINR } from "@/lib/utils";
import { usePortionWise } from "@/context/PortionWiseContext";
import { FoodImage } from "@/components/ui/FoodImage";
import { MenuItemCard } from "@/components/MenuItemCard";
import { JourneySteps } from "@/components/JourneySteps";
import { DiningContextControls } from "@/components/DiningContextControls";

export default function MenuPage() {
  const router = useRouter();
  const {
    restaurant,
    menu,
    groupSize,
    hungerLevel,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    totalItemsCount,
    subtotal,
  } = usePortionWise();

  const [preferencesConfirmed, setPreferencesConfirmed] = useState(false);

  const hungerInfo =
    HUNGER_LEVELS.find((h) => h.level === hungerLevel) ?? HUNGER_LEVELS[2];

  const filteredMenu = menu.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.cuisineTag === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.cuisineTag.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const handleConfirmPreferences = () => {
    setPreferencesConfirmed(true);
    const dishesSection = document.getElementById("menu-dishes");
    if (dishesSection) {
      dishesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleGoToOrderPage = () => {
    router.push("/cart");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 pb-28 md:pb-12">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#686B78] hover:text-[#282C3F] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Discovery</span>
        </Link>
      </div>

      <JourneySteps active="menu" />

      {/* Restaurant Banner */}
      <section className="rounded-3xl bg-white border border-[#EFECE8] p-5 sm:p-7 shadow-[0_4px_20px_rgba(40,44,63,0.05)] mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl overflow-hidden border border-[#EFECE8] bg-[#FFF0E2] shrink-0">
              <FoodImage
                src="/images/chicken-biryani.jpg"
                alt={restaurant.name}
                fallbackEmoji="🍛"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#282C3F]">
                  {restaurant.name}
                </h1>
                <span className="rounded-full bg-[#FFF0E2] px-2.5 py-0.5 text-[11px] font-semibold text-[#D96508]">
                  Demo Menu
                </span>
              </div>
              <p className="mt-1 text-sm text-[#686B78]">
                {restaurant.cuisines.join(" · ")} · {restaurant.location}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#239B69] px-2 py-0.5 font-bold text-white">
                  <Star className="h-3.5 w-3.5 fill-white" />
                  {restaurant.rating}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#282C3F]">
                  <Clock className="h-4 w-4 text-[#FC8019]" />
                  {restaurant.deliveryTime}
                </span>
                <span className="inline-flex items-center gap-1 text-[#686B78]">
                  <Info className="h-3.5 w-3.5" />
                  Serving ranges provided by restaurant
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Go to Order Page CTA */}
          <div className="hidden md:block shrink-0">
            <button
              type="button"
              onClick={handleGoToOrderPage}
              className="inline-flex items-center gap-3 rounded-2xl bg-[#FC8019] hover:bg-[#e56d0b] px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <div className="text-left leading-tight">
                <div className="text-[11px] font-medium text-white/90">
                  {totalItemsCount}{" "}
                  {totalItemsCount === 1 ? "item" : "items"} ·{" "}
                  {formatINR(subtotal)}
                </div>
                <div>Go to Order Page</div>
              </div>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* STEP 1 ON MENU: Enter Dining Preferences First (People + Hunger 1-5) */}
      <section className="mb-7 rounded-3xl bg-white border-2 border-[#FC8019]/30 p-5 sm:p-7 shadow-[0_6px_24px_rgba(252,128,25,0.08)]">
        {!preferencesConfirmed ? (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="inline-flex items-center rounded-full bg-[#FFF0E2] px-3 py-1 text-xs font-bold text-[#D96508]">
                  Step 1 · Before You Order
                </span>
                <h2 className="mt-2 text-lg sm:text-xl font-extrabold text-[#282C3F]">
                  Enter your dining preferences
                </h2>
                <p className="mt-0.5 text-sm text-[#686B78]">
                  Tell us how many people are eating and how hungry you are
                  (1–5), then select your dishes below.
                </p>
              </div>
            </div>

            <DiningContextControls />

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#F2EFEA]">
              <p className="text-xs text-[#686B78]">
                Selected:{" "}
                <strong className="text-[#282C3F]">
                  {groupSize} {groupSize === 1 ? "person" : "people"}
                </strong>{" "}
                ·{" "}
                <strong className="text-[#282C3F]">
                  Hunger {hungerLevel}/5 ({hungerInfo.label})
                </strong>
              </p>
              <button
                type="button"
                onClick={handleConfirmPreferences}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
              >
                <span>Confirm Preferences &amp; Order Food</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#239B69]/12 px-3 py-1 text-xs font-bold text-[#239B69]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Preferences saved
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#282C3F]">
                <Users className="h-4 w-4 text-[#FC8019]" />
                {groupSize} {groupSize === 1 ? "person" : "people"}
              </span>
              <span className="text-[#D4CFC7]">•</span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#282C3F]">
                <Flame className="h-4 w-4 text-[#FC8019]" />
                Hunger {hungerLevel}/5 ({hungerInfo.label})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPreferencesConfirmed(false)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FC8019] hover:underline self-start sm:self-auto cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit preferences</span>
            </button>
          </div>
        )}
      </section>

      {/* STEP 2 ON MENU: Browse & Order Food */}
      <div id="menu-dishes" className="scroll-mt-24">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#282C3F]">
            Step 2 · Order your dishes
          </h2>
          <span className="text-xs text-[#686B78]">
            Add items below, then go to the Order Page
          </span>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold border transition-colors cursor-pointer ${
              selectedCategory === "All"
                ? "bg-[#282C3F] text-white border-[#282C3F]"
                : "bg-white text-[#282C3F] border-[#E9E6E1] hover:border-[#FC8019]"
            }`}
          >
            All ({menu.length})
          </button>
          {FOOD_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(isActive ? "All" : category)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#FC8019] text-white border-[#FC8019]"
                    : "bg-white text-[#282C3F] border-[#E9E6E1] hover:border-[#FC8019]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Menu Grid + Desktop Order Summary Sidebar (NO Check Portions here) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            {filteredMenu.length > 0 ? (
              filteredMenu.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))
            ) : (
              <div className="rounded-2xl bg-white border border-[#EFECE8] p-8 text-center">
                <p className="font-semibold text-[#282C3F]">
                  No menu items match your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSearchQuery("");
                  }}
                  className="mt-3 rounded-xl bg-[#FC8019] px-4 py-2 text-sm font-bold text-white cursor-pointer"
                >
                  Show All Menu Items
                </button>
              </div>
            )}
          </div>

          {/* Desktop Sticky Order Summary Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24 rounded-3xl bg-white border border-[#EFECE8] p-6 shadow-[0_4px_20px_rgba(40,44,63,0.06)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#282C3F]">Your Order</h2>
              <span className="rounded-full bg-[#FFF0E2] px-2.5 py-0.5 text-xs font-bold text-[#FC8019]">
                {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"}
              </span>
            </div>
            <div className="h-px w-10 bg-[#FC8019]" />

            <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E7DA] p-3.5 text-xs space-y-1">
              <div className="flex items-center justify-between text-[#686B78]">
                <span>People eating</span>
                <strong className="text-[#282C3F]">
                  {groupSize} {groupSize === 1 ? "person" : "people"}
                </strong>
              </div>
              <div className="flex items-center justify-between text-[#686B78]">
                <span>Hunger level</span>
                <strong className="text-[#282C3F]">
                  {hungerLevel}/5 ({hungerInfo.label})
                </strong>
              </div>
            </div>

            {totalItemsCount === 0 ? (
              <div className="py-6 text-center">
                <ShoppingBag className="h-8 w-8 text-[#D4CFC7] mx-auto" />
                <p className="mt-2 text-xs font-medium text-[#686B78]">
                  Add dishes from the menu, then proceed to your Order Page.
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#686B78]">Item subtotal</span>
                  <span className="font-extrabold text-[#282C3F] tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleGoToOrderPage}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] py-3.5 px-4 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <span>Proceed to Order Page</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Sticky Mobile Order CTA Bar (NO Check Portions / Wastage spoiler here) */}
      <div className="md:hidden fixed bottom-3 left-3 right-3 z-40">
        <div className="rounded-2xl bg-[#239B69] text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-white/90">
              {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"} ·{" "}
              {groupSize} {groupSize === 1 ? "person" : "people"}
            </p>
            <p className="text-base font-extrabold tabular-nums">
              {formatINR(subtotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleGoToOrderPage}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[#239B69] shadow-xs cursor-pointer"
          >
            <span>Go to Order Page</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
