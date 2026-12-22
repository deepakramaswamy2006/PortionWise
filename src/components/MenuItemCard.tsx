"use client";

import React, { useState } from "react";
import { Minus, Plus, Users } from "lucide-react";
import { MenuItem } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { usePortionWise } from "@/context/PortionWiseContext";
import { FoodImage } from "@/components/ui/FoodImage";
import { VegBadge } from "@/components/VegBadge";

interface MenuItemCardProps {
  item: MenuItem;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const { cart, addToCart, updateQuantity } = usePortionWise();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    item.variants[0]?.id ?? ""
  );

  const activeVariant =
    item.variants.find((v) => v.id === selectedVariantId) ?? item.variants[0];

  const cartEntry = cart.find(
    (c) => c.itemId === item.id && c.variantId === activeVariant.id
  );
  const quantity = cartEntry?.quantity ?? 0;

  const otherVariantsInCart = cart.filter(
    (c) => c.itemId === item.id && c.variantId !== activeVariant.id && c.quantity > 0
  );

  return (
    <div className="group rounded-2xl bg-white border border-[#EFECE8] p-4 sm:p-5 shadow-[0_2px_12px_rgba(40,44,63,0.05)] hover:shadow-[0_6px_20px_rgba(40,44,63,0.08)] transition-shadow">
      <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-4 sm:gap-6">
        {/* Left: Dish details + variant selector */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <VegBadge isVeg={item.isVeg} />
            {item.bestseller && (
              <span className="inline-flex items-center rounded-md bg-[#FFF0E2] px-2 py-0.5 text-[11px] font-semibold text-[#D96508]">
                Bestseller
              </span>
            )}
            <span className="text-[11px] font-medium text-[#686B78] uppercase tracking-wider">
              {item.cuisineTag}
            </span>
          </div>

          <h3 className="mt-1.5 text-base sm:text-lg font-bold text-[#282C3F] leading-snug">
            {item.name}
          </h3>

          <div className="mt-1 flex items-center gap-2.5 flex-wrap">
            <span className="text-base font-bold text-[#282C3F]">
              {formatINR(activeVariant.price)}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF9F4] border border-[#F1E6D8] px-2.5 py-0.5 text-xs font-medium text-[#686B78]">
              <Users className="h-3 w-3 text-[#FC8019]" />
              {activeVariant.servingRange
                ? `Est. serving: ${activeVariant.servingRange.label}`
                : "Serving estimate not listed"}
            </span>
          </div>

          <p className="mt-2 text-sm text-[#686B78] leading-relaxed">
            {item.description}
          </p>

          {/* Portion Variants */}
          {item.variants.length > 1 && (
            <div className="mt-3.5">
              <p className="text-xs font-semibold text-[#282C3F] mb-2">
                Select portion size:
              </p>
              <div className="flex flex-wrap gap-2">
                {item.variants.map((variant) => {
                  const isSelected = variant.id === activeVariant.id;
                  const variantQty =
                    cart.find(
                      (c) => c.itemId === item.id && c.variantId === variant.id
                    )?.quantity ?? 0;

                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`text-left rounded-xl px-3 py-2 text-xs border transition-all ${
                        isSelected
                          ? "border-[#FC8019] bg-[#FFF0E2] text-[#282C3F] shadow-xs"
                          : "border-[#E9E6E1] bg-white text-[#686B78] hover:border-[#FC8019]/50"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[#282C3F]">
                        <span>{variant.label}</span>
                        <span>·</span>
                        <span>{formatINR(variant.price)}</span>
                        {variantQty > 0 && (
                          <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#239B69] px-1 text-[10px] font-bold text-white">
                            {variantQty}
                          </span>
                        )}
                      </div>
                      {variant.servingRange && (
                        <div className="mt-0.5 text-[11px] text-[#686B78]">
                          Serves {variant.servingRange.label}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {otherVariantsInCart.length > 0 && (
            <p className="mt-2 text-xs font-medium text-[#239B69]">
              Also in cart:{" "}
              {otherVariantsInCart
                .map((c) => {
                  const v = item.variants.find((vr) => vr.id === c.variantId);
                  return `${v?.shortLabel ?? ""} × ${c.quantity}`;
                })
                .join(", ")}
            </p>
          )}
        </div>

        {/* Right: Food Thumbnail + Add / Stepper */}
        <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-3 shrink-0">
          <div className="relative h-28 w-28 sm:h-32 sm:w-32 rounded-xl overflow-hidden border border-[#EFECE8] bg-[#FFF9F4] shrink-0">
            <FoodImage
              src={item.image}
              alt={item.name}
              fallbackEmoji={item.fallbackEmoji}
            />
          </div>

          <div className="w-28 sm:w-32 flex justify-center sm:-mt-6 relative z-10">
            {quantity === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(item.id, activeVariant.id)}
                className="w-full rounded-xl bg-white hover:bg-[#FFF0E2] border border-[#E2DDD5] hover:border-[#FC8019] py-2 px-4 text-sm font-bold text-[#239B69] hover:text-[#FC8019] shadow-sm transition-colors"
              >
                ADD
              </button>
            ) : (
              <div className="w-full flex items-center justify-between rounded-xl bg-white border border-[#239B69] px-2 py-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(item.id, activeVariant.id, quantity - 1)
                  }
                  aria-label={`Decrease ${item.name} quantity`}
                  className="p-1 rounded-lg text-[#239B69] hover:bg-[#239B69]/10 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold text-[#239B69] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(item.id, activeVariant.id, quantity + 1)
                  }
                  aria-label={`Increase ${item.name} quantity`}
                  className="p-1 rounded-lg text-[#239B69] hover:bg-[#239B69]/10 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
