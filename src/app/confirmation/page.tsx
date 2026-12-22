"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Flame,
  MessageSquareHeart,
  RotateCcw,
  ShoppingBag,
  Users,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import { usePortionWise } from "@/context/PortionWiseContext";
import { VegBadge } from "@/components/VegBadge";
import { JourneySteps } from "@/components/JourneySteps";

export default function ConfirmationPage() {
  const {
    restaurant,
    menu,
    cart,
    groupSize,
    analysis,
    checkAction,
    lastAdjustmentSummary,
    subtotal,
    deliveryFee,
    totalAmount,
  } = usePortionWise();

  const resolvedItems = cart
    .map((entry) => {
      const item = menu.find((m) => m.id === entry.itemId);
      const variant = item?.variants.find((v) => v.id === entry.variantId);
      if (!item || !variant) return null;
      return { item, variant, quantity: entry.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-10 pb-16">
      <JourneySteps active="confirmation" />

      <div className="rounded-3xl bg-white border border-[#EFECE8] p-6 sm:p-10 shadow-[0_8px_32px_rgba(40,44,63,0.07)] animate-fade-up">
        {/* Confirmation Hero */}
        <div className="text-center pb-6 border-b border-[#F2EFEA]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#239B69]/12 text-[#239B69]">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#239B69]/12 px-3.5 py-1 text-xs font-bold text-[#239B69]">
            Demo order confirmed
          </span>

          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#282C3F]">
            Your order is ready!
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#686B78]">
            Thanks for making a thoughtful food choice.
          </p>

          {checkAction === "adjusted" && lastAdjustmentSummary && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FFF0E2] px-4 py-2 text-xs font-semibold text-[#D96508]">
              <span>
                Optimized: Est. wastage {lastAdjustmentSummary.beforeWastagePct}%
                → {lastAdjustmentSummary.afterWastagePct}% · Saved{" "}
                {formatINR(lastAdjustmentSummary.savedAmount)}
              </span>
            </div>
          )}
        </div>

        {/* Order Metadata */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E7DA] p-3.5">
            <p className="text-xs font-medium text-[#686B78]">Restaurant</p>
            <p className="mt-0.5 text-sm font-bold text-[#282C3F]">
              {restaurant.name}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E7DA] p-3.5">
            <p className="text-xs font-medium text-[#686B78]">Group Size</p>
            <p className="mt-0.5 text-sm font-bold text-[#282C3F] inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#FC8019]" />
              {groupSize} {groupSize === 1 ? "person" : "people"}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E7DA] p-3.5">
            <p className="text-xs font-medium text-[#686B78]">Hunger Level</p>
            <p className="mt-0.5 text-sm font-bold text-[#282C3F] inline-flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-[#FC8019]" />
              {analysis.hungerLevel}/5 ({analysis.hungerLabel})
            </p>
          </div>
          <div className="rounded-2xl bg-[#FFF9F4] border border-[#F3E7DA] p-3.5">
            <p className="text-xs font-medium text-[#686B78]">Order Status</p>
            <p className="mt-0.5 text-sm font-bold text-[#239B69]">
              Demo order confirmed
            </p>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="mt-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#686B78] mb-3">
            Ordered Items
          </h2>
          {resolvedItems.length === 0 ? (
            <div className="rounded-2xl bg-[#FFF9F4] p-5 text-center text-sm text-[#686B78]">
              No items in this demo order.{" "}
              <Link href="/menu" className="font-bold text-[#FC8019] underline">
                Browse Menu
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#EFECE8] divide-y divide-[#F2EFEA]">
              {resolvedItems.map(({ item, variant, quantity }) => (
                <div
                  key={`${item.id}-${variant.id}`}
                  className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <VegBadge isVeg={item.isVeg} />
                    <div className="truncate">
                      <span className="font-bold text-[#282C3F]">
                        {item.name}
                      </span>{" "}
                      <span className="text-[#686B78]">
                        ({variant.shortLabel}) × {quantity}
                      </span>
                    </div>
                  </div>
                  <span className="font-bold text-[#282C3F] tabular-nums shrink-0">
                    {formatINR(variant.price * quantity)}
                  </span>
                </div>
              ))}
              <div className="px-4 py-3 bg-[#FFF9F4]/60 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#686B78]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#686B78]">
                  <span>Delivery fee (demo)</span>
                  <span className="tabular-nums">{formatINR(deliveryFee)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-[#282C3F] text-base pt-1 border-t border-[#EAE4DC]">
                  <span>Total Paid (Simulated)</span>
                  <span className="tabular-nums">{formatINR(totalAmount)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-[#686B78] text-center">
          Simulated checkout confirmation for demonstration purposes. No real
          payment or restaurant order was placed.
        </p>

        {/* Actions */}
        <div className="mt-7 flex flex-col sm:flex-row gap-3">
          <Link
            href="/feedback"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] py-3.5 px-6 text-sm sm:text-base font-bold text-white shadow-sm transition-colors"
          >
            <MessageSquareHeart className="h-4 w-4" />
            <span>Share Meal Feedback</span>
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#FFF9F4] border border-[#E9E6E1] py-3.5 px-5 text-sm font-semibold text-[#282C3F] transition-colors"
          >
            <ShoppingBag className="h-4 w-4 text-[#FC8019]" />
            <span>Edit Cart</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#FFF9F4] border border-[#E9E6E1] py-3.5 px-5 text-sm font-semibold text-[#686B78] transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
