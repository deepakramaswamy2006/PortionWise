"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { DEMO_DELIVERY_FEE } from "@/lib/data";
import { formatINR } from "@/lib/utils";
import { usePortionWise } from "@/context/PortionWiseContext";
import { FoodImage } from "@/components/ui/FoodImage";
import { VegBadge } from "@/components/VegBadge";
import { JourneySteps } from "@/components/JourneySteps";
import { DiningContextControls } from "@/components/DiningContextControls";

export default function CartPage() {
  const router = useRouter();
  const {
    restaurant,
    menu,
    cart,
    groupSize,
    analysis,
    updateQuantity,
    removeFromCart,
    loadDemoCart,
    skipPortionCheck,
    subtotal,
    deliveryFee,
    totalAmount,
    totalItemsCount,
  } = usePortionWise();

  const resolvedItems = cart
    .map((entry) => {
      const item = menu.find((m) => m.id === entry.itemId);
      const variant = item?.variants.find((v) => v.id === entry.variantId);
      if (!item || !variant) return null;
      return { item, variant, quantity: entry.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const handleCheckPortions = () => {
    router.push("/analysis");
  };

  const handleSkipAndContinue = () => {
    skipPortionCheck();
    router.push("/confirmation");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8 pb-16">
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#686B78] hover:text-[#282C3F] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Menu</span>
        </Link>

        <button
          type="button"
          onClick={loadDemoCart}
          className="text-xs font-semibold text-[#FC8019] hover:underline cursor-pointer"
        >
          Reset to 3-person demo order
        </button>
      </div>

      <JourneySteps active="cart" />

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#282C3F]">
          Your Order
        </h1>
        <p className="mt-1 text-sm text-[#686B78]">
          Review your items from{" "}
          <span className="font-semibold text-[#282C3F]">
            {restaurant.name}
          </span>{" "}
          and click <strong className="text-[#282C3F]">Check My Portions</strong>{" "}
          before placing your order.
        </p>
      </div>

      {resolvedItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EFECE8] p-10 text-center shadow-[0_4px_20px_rgba(40,44,63,0.05)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0E2] text-[#FC8019]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-[#282C3F]">
            Your order is empty
          </h2>
          <p className="mt-1.5 text-sm text-[#686B78] max-w-md mx-auto">
            Add dishes from Campus Kitchen or load the preconfigured 3-person
            demonstration order to try PortionWise.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadDemoCart}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] px-5 py-3 text-sm font-bold text-white shadow-sm cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Load 3-Person Demo Order</span>
            </button>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFF9F4] hover:bg-[#FFF0E2] border border-[#EFECE8] px-5 py-3 text-sm font-semibold text-[#282C3F]"
            >
              <span>Browse Campus Kitchen Menu</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Restaurant items + Group Preferences */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-3xl bg-white border border-[#EFECE8] p-5 sm:p-6 shadow-[0_4px_20px_rgba(40,44,63,0.05)]">
              <div className="flex items-center justify-between border-b border-[#F2EFEA] pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#FC8019]">
                    Ordering from
                  </span>
                  <h2 className="text-lg font-bold text-[#282C3F]">
                    {restaurant.name}
                  </h2>
                </div>
                <span className="rounded-full bg-[#FFF9F4] border border-[#EFECE8] px-3 py-1 text-xs font-semibold text-[#686B78]">
                  {totalItemsCount}{" "}
                  {totalItemsCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="divide-y divide-[#F2EFEA]">
                {resolvedItems.map(({ item, variant, quantity }) => (
                  <div
                    key={`${item.id}-${variant.id}`}
                    className="py-4 flex items-start gap-4"
                  >
                    <div className="h-20 w-20 rounded-xl overflow-hidden border border-[#EFECE8] bg-[#FFF9F4] shrink-0">
                      <FoodImage
                        src={item.image}
                        alt={item.name}
                        fallbackEmoji={item.fallbackEmoji}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <VegBadge isVeg={item.isVeg} />
                            <h3 className="font-bold text-[#282C3F] text-base leading-snug">
                              {item.name}
                            </h3>
                            <span className="rounded-md bg-[#FFF9F4] border border-[#EFECE8] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#686B78]">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-medium text-[#686B78]">
                            {variant.label}
                            {variant.servingRange
                              ? ` · Serves ${variant.servingRange.label}`
                              : ""}
                          </p>
                        </div>

                        <span className="font-bold text-[#282C3F] text-sm sm:text-base tabular-nums shrink-0">
                          {formatINR(variant.price * quantity)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-xl border border-[#E2DDD5] bg-[#FFF9F4]/60 px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, variant.id, quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-1 rounded-lg text-[#282C3F] hover:bg-white transition-colors"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-[#282C3F] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, variant.id, quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-1 rounded-lg text-[#239B69] hover:bg-white transition-colors"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id, variant.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#686B78] hover:text-[#D94F3D] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F2EFEA] flex justify-end">
                <Link
                  href="/menu"
                  className="text-xs font-bold text-[#FC8019] hover:underline"
                >
                  + Add more dishes from menu
                </Link>
              </div>
            </section>

            {/* Dining Preferences Summary / Edit */}
            <section className="rounded-3xl bg-white border border-[#EFECE8] p-5 sm:p-6 shadow-[0_4px_20px_rgba(40,44,63,0.05)] space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#282C3F]">
                  Your Dining Preferences
                </h2>
                <p className="mt-0.5 text-sm text-[#686B78]">
                  Adjust people or hunger level anytime before running your
                  PortionWise check.
                </p>
              </div>

              <DiningContextControls />
            </section>
          </div>

          {/* Right column: Bill summary + Check My Portions CTA */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-white border border-[#EFECE8] p-5 sm:p-6 shadow-[0_4px_20px_rgba(40,44,63,0.06)] space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#282C3F]">Bill Summary</h2>
              <div className="mt-2 h-px w-10 bg-[#FC8019]" />
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-[#686B78]">
                <span>Item subtotal</span>
                <span className="font-semibold text-[#282C3F] tabular-nums">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#686B78]">
                <span>
                  Delivery fee{" "}
                  <span className="text-xs text-[#686B78]">(demo amount)</span>
                </span>
                <span className="font-semibold text-[#282C3F] tabular-nums">
                  {formatINR(deliveryFee || DEMO_DELIVERY_FEE)}
                </span>
              </div>
              <div className="border-t border-dashed border-[#E5DFD7] pt-3 flex items-center justify-between">
                <span className="text-base font-extrabold text-[#282C3F]">
                  To Pay
                </span>
                <span className="text-xl font-extrabold text-[#282C3F] tabular-nums">
                  {formatINR(totalAmount)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E7DA] p-3.5 text-xs text-[#686B78] leading-relaxed">
              Ready to check portions for{" "}
              <strong className="text-[#282C3F]">
                {groupSize} {groupSize === 1 ? "person" : "people"}
              </strong>{" "}
              at{" "}
              <strong className="text-[#282C3F]">
                Hunger {analysis.hungerLevel}/5 ({analysis.hungerLabel})
              </strong>
              . PortionWise never changes your order without permission.
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleCheckPortions}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] py-3.5 px-5 text-sm sm:text-base font-bold text-white shadow-sm hover:shadow transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>Check My Portions</span>
              </button>

              <button
                type="button"
                onClick={handleSkipAndContinue}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-[#FFF9F4] border border-[#E9E6E1] py-3 px-5 text-sm font-semibold text-[#686B78] hover:text-[#282C3F] transition-colors cursor-pointer"
              >
                <span>Skip and continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
