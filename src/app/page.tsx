"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { FOOD_CATEGORIES } from "@/lib/data";
import { CuisineFilterCategory } from "@/lib/types";
import { usePortionWise } from "@/context/PortionWiseContext";
import { FoodImage } from "@/components/ui/FoodImage";
import { MenuItemCard } from "@/components/MenuItemCard";

export default function HomePage() {
  const router = useRouter();
  const {
    restaurant,
    menu,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    loadDemoCart,
  } = usePortionWise();

  const handleTryDemo = () => {
    loadDemoCart();
    router.push("/cart");
  };

  const handleSelectCategory = (cat: CuisineFilterCategory) => {
    setSelectedCategory(selectedCategory === cat ? "All" : cat);
  };

  const filteredItems = menu.filter((item) => {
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

  const showQuickDishes =
    selectedCategory !== "All" || searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-[#EFECE8] shadow-[0_6px_30px_rgba(40,44,63,0.06)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF0E2] px-3.5 py-1.5 text-xs font-semibold text-[#D96508] mb-5">
              <Sparkles className="h-3.5 w-3.5 text-[#FC8019]" />
              <span>PortionWise · Right portions. Less waste. Better ordering.</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#282C3F] leading-[1.12]">
              Good food. Just the right amount.
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#686B78] max-w-xl leading-relaxed">
              Discover your favourites and let PortionWise help you choose the
              right quantity.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={handleTryDemo}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <span>Try PortionWise Demo</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#restaurants"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFF9F4] hover:bg-[#FFF0E2] border border-[#EFECE8] px-6 py-3.5 text-sm sm:text-base font-semibold text-[#282C3F] transition-colors"
              >
                <UtensilsCrossed className="h-4 w-4 text-[#FC8019]" />
                <span>Explore Restaurants</span>
              </a>
            </div>

            <p className="mt-4 text-xs text-[#686B78]">
              Demo shortcut loads a 3-person order from Campus Kitchen straight
              into Smart Cart.
            </p>
          </div>

          <div className="lg:col-span-5 h-60 sm:h-72 lg:h-full min-h-[280px] relative bg-[#FFF0E2]">
            <FoodImage
              src={restaurant.heroImage}
              alt="Campus Kitchen Indian dining spread with biryani and starters"
              fallbackEmoji="🍛"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#282C3F]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-white/25 lg:via-transparent lg:to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 backdrop-blur-sm p-3.5 shadow-md border border-[#EFECE8]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#FC8019] uppercase tracking-wide">
                    Smart Portion Check
                  </p>
                  <p className="text-sm font-bold text-[#282C3F]">
                    Compare pack sizes before checkout
                  </p>
                </div>
                <span className="rounded-lg bg-[#239B69]/12 px-2.5 py-1 text-xs font-bold text-[#239B69] shrink-0">
                  Your choice
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Food Category Chips */}
      <section aria-label="Food categories">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#282C3F]">
              What are you craving?
            </h2>
            <p className="text-xs sm:text-sm text-[#686B78]">
              Select a category to filter dishes or browse Campus Kitchen
            </p>
          </div>
          {selectedCategory !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="text-xs font-semibold text-[#FC8019] hover:underline"
            >
              Clear filter
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all border ${
              selectedCategory === "All"
                ? "bg-[#282C3F] text-white border-[#282C3F] shadow-xs"
                : "bg-white text-[#282C3F] border-[#E9E6E1] hover:border-[#FC8019]"
            }`}
          >
            All
          </button>
          {FOOD_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleSelectCategory(category)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all border cursor-pointer ${
                  isActive
                    ? "bg-[#FC8019] text-white border-[#FC8019] shadow-xs"
                    : "bg-white text-[#282C3F] border-[#E9E6E1] hover:border-[#FC8019] hover:bg-[#FFF9F4]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filtered Dish Results when category or search is active */}
      {showQuickDishes && (
        <section className="animate-fade-up">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#282C3F]">
              {selectedCategory !== "All"
                ? `${selectedCategory} from ${restaurant.name}`
                : `Matching dishes (${filteredItems.length})`}
            </h2>
            <Link
              href="/menu"
              className="text-sm font-semibold text-[#FC8019] hover:underline"
            >
              Open full menu
            </Link>
          </div>

          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {filteredItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#EFECE8] p-8 text-center">
              <p className="text-base font-semibold text-[#282C3F]">
                No dishes matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-sm text-[#686B78]">
                Try clearing your search or explore the full Campus Kitchen menu.
              </p>
              <Link
                href="/menu"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FC8019] px-5 py-2.5 text-sm font-bold text-white"
              >
                View Full Menu
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Restaurant Card Section */}
      <section id="restaurants" className="scroll-mt-24">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#282C3F]">
              Featured Restaurant
            </h2>
            <p className="text-xs sm:text-sm text-[#686B78]">
              Demonstration restaurant near {restaurant.location}
            </p>
          </div>
          <span className="rounded-full bg-white border border-[#EFECE8] px-3 py-1 text-xs font-medium text-[#686B78]">
            Demonstration data
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="md:col-span-2 lg:col-span-2 rounded-3xl bg-white border border-[#EFECE8] overflow-hidden shadow-[0_4px_20px_rgba(40,44,63,0.06)] hover:shadow-[0_8px_28px_rgba(40,44,63,0.1)] transition-shadow flex flex-col sm:flex-row">
            <div className="sm:w-64 h-52 sm:h-auto relative bg-[#FFF0E2] shrink-0">
              <FoodImage
                src="/images/chicken-biryani.jpg"
                alt={restaurant.name}
                fallbackEmoji="🍛"
              />
              <span className="absolute top-3 left-3 rounded-lg bg-[#282C3F]/85 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white">
                Demo Partner
              </span>
            </div>

            <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-[#282C3F]">
                      {restaurant.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#686B78]">
                      {restaurant.cuisines.join(", ")}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-lg bg-[#239B69] px-2.5 py-1 text-xs font-bold text-white shrink-0">
                    <Star className="h-3.5 w-3.5 fill-white" />
                    <span>{restaurant.rating}</span>
                  </div>
                </div>

                <div className="mt-4 h-px w-12 bg-[#FC8019]" />

                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[#282C3F]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-4 w-4 text-[#FC8019]" />
                    {restaurant.deliveryTime}
                  </span>
                  <span className="text-[#686B78] text-xs">
                    Serving guides listed on every main dish
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <Link
                  href="/menu"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] px-5 py-2.5 text-sm font-bold text-white transition-colors shadow-xs"
                >
                  <span>View Menu</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[#686B78]">
                  Fictional demo restaurant
                </span>
              </div>
            </div>
          </div>

          {/* Quick How-it-Works Summary Card */}
          <div className="rounded-3xl bg-[#FFF0E2]/70 border border-[#FC8019]/20 p-6 flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-[#FC8019] shadow-2xs">
                How PortionWise helps
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#282C3F]">
                Order with confidence for any group
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#282C3F]">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#FC8019] shrink-0" />
                  <span>Checks pack serving estimates against your diners.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#FC8019] shrink-0" />
                  <span>Accounts for starters and side dishes in your cart.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#FC8019] shrink-0" />
                  <span>Never auto-removes food—you stay in control.</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleTryDemo}
              className="mt-5 w-full rounded-xl bg-white hover:bg-[#FFF9F4] border border-[#FC8019]/30 py-2.5 px-4 text-sm font-bold text-[#FC8019] transition-colors cursor-pointer"
            >
              Launch 3-Person Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
