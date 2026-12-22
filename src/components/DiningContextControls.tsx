"use client";

import React from "react";
import { Flame, Users } from "lucide-react";
import { HUNGER_LEVELS } from "@/lib/data";
import { HungerLevel } from "@/lib/types";
import { usePortionWise } from "@/context/PortionWiseContext";

const GROUP_SIZES = [1, 2, 3, 4, 5, 6, 7, 8];

interface DiningContextControlsProps {
  compact?: boolean;
}

export function DiningContextControls({
  compact = false,
}: DiningContextControlsProps) {
  const { groupSize, setGroupSize, hungerLevel, setHungerLevel } =
    usePortionWise();

  const activeHunger =
    HUNGER_LEVELS.find((h) => h.level === hungerLevel) ?? HUNGER_LEVELS[2];

  return (
    <div className={compact ? "space-y-4" : "space-y-5"}>
      {/* Number of people */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#282C3F]">
            <Users className="h-4 w-4 text-[#FC8019]" />
            <span>How many people are eating?</span>
          </label>
          <span className="rounded-full bg-[#FFF0E2] px-2.5 py-0.5 text-xs font-bold text-[#D96508] tabular-nums">
            {groupSize} {groupSize === 1 ? "person" : "people"}
          </span>
        </div>

        <div
          className={`grid gap-1.5 ${
            compact ? "grid-cols-4" : "grid-cols-4 sm:grid-cols-8 gap-2"
          }`}
          role="radiogroup"
          aria-label="Number of people eating"
        >
          {GROUP_SIZES.map((num) => {
            const isSelected = groupSize === num;
            return (
              <button
                key={num}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setGroupSize(num)}
                className={`rounded-xl py-2 text-xs sm:text-sm font-bold transition-all border cursor-pointer tabular-nums ${
                  isSelected
                    ? "bg-[#FC8019] text-white border-[#FC8019] shadow-xs"
                    : "bg-[#FFF9F4] text-[#282C3F] border-[#E9E6E1] hover:border-[#FC8019] hover:bg-[#FFF0E2]"
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hunger Level (1-5) */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#282C3F]">
            <Flame className="h-4 w-4 text-[#FC8019]" />
            <span>How hungry are you? (1–5)</span>
          </label>
          <span className="text-xs font-semibold text-[#686B78]">
            {hungerLevel}/5 ·{" "}
            <span className="text-[#282C3F] font-bold">
              {activeHunger.label}
            </span>
          </span>
        </div>

        <div
          className="grid grid-cols-5 gap-1.5"
          role="radiogroup"
          aria-label="Hunger level from 1 to 5"
        >
          {HUNGER_LEVELS.map((h) => {
            const isSelected = hungerLevel === (h.level as HungerLevel);
            return (
              <button
                key={h.level}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setHungerLevel(h.level)}
                className={`rounded-xl px-1.5 py-2 text-center border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#282C3F] text-white border-[#282C3F] shadow-xs"
                    : "bg-[#FFF9F4] text-[#282C3F] border-[#E9E6E1] hover:border-[#FC8019]"
                }`}
              >
                <div className="text-xs sm:text-sm font-extrabold tabular-nums">
                  {h.level}
                </div>
                <div
                  className={`text-[10px] font-medium truncate ${
                    isSelected ? "text-white/85" : "text-[#686B78]"
                  }`}
                >
                  {h.shortLabel}
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-[#686B78]">
          {activeHunger.description} ({activeHunger.multiplier}× baseline
          appetite per person)
        </p>
      </div>
    </div>
  );
}
