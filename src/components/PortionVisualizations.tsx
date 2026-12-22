"use client";

import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { PortionAnalysisResult } from "@/lib/types";

interface WastageGaugeProps {
  estimatedPct: number;
  thresholdPct: number;
}

/**
 * Clean semi-circular SVG wastage gauge showing current estimated wastage %
 * against the prototype wastage threshold (default 20%).
 */
export function WastageGauge({
  estimatedPct,
  thresholdPct,
}: WastageGaugeProps) {
  const activePct = Math.min(100, Math.max(0, estimatedPct));
  const clampedThresh = Math.min(100, Math.max(0, thresholdPct));

  const isOver = activePct > clampedThresh;

  // Semi-circle geometry (radius 74, center 100, 92)
  const r = 74;
  const cx = 100;
  const cy = 92;
  const circumference = Math.PI * r;
  const activeStroke = (activePct / 100) * circumference;

  // Threshold marker point along the top semi-circle (180deg -> 0deg)
  const threshAngleRad = Math.PI * (1 - clampedThresh / 100);
  const tx1 = cx + (r - 9) * Math.cos(threshAngleRad);
  const ty1 = cy - (r - 9) * Math.sin(threshAngleRad);
  const tx2 = cx + (r + 9) * Math.cos(threshAngleRad);
  const ty2 = cy - (r + 9) * Math.sin(threshAngleRad);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 200 112"
        className="w-full max-w-[230px] overflow-visible"
        role="img"
        aria-label={`Current food wastage ${activePct} percent, threshold ${clampedThresh} percent`}
      >
        {/* Background track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#EFECE8"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Safe Zone green subtle highlight up to threshold */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#239B69"
          strokeOpacity="0.18"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${(clampedThresh / 100) * circumference} ${circumference}`}
        />

        {/* Active Wastage Arc */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={isOver ? "#FC8019" : "#239B69"}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${activeStroke} ${circumference}`}
          className="transition-all duration-500 ease-out"
        />

        {/* Threshold Marker Line */}
        <line
          x1={tx1}
          y1={ty1}
          x2={tx2}
          y2={ty2}
          stroke="#282C3F"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Center Percentage Readout */}
        <text
          x={cx}
          y={cy - 16}
          textAnchor="middle"
          className="fill-[#282C3F] text-[28px] font-extrabold"
        >
          {activePct}%
        </text>
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          className="fill-[#686B78] text-[10px] font-semibold"
        >
          Current Food Wastage
        </text>
      </svg>

      <div className="mt-1 flex items-center gap-3 text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1 text-[#239B69]">
          <span className="h-2 w-2 rounded-full bg-[#239B69]" />
          Safe (≤{clampedThresh}%)
        </span>
        <span className="inline-flex items-center gap-1 text-[#FC8019]">
          <span className="h-2 w-2 rounded-full bg-[#FC8019]" />
          Above Threshold
        </span>
      </div>
    </div>
  );
}

interface FoodLoadBreakdownChartProps {
  analysis: PortionAnalysisResult;
  projectedLoadUnits?: number;
}

/**
 * Horizontal stacked bar comparing ordered food load by dish type
 * (Main Course, Starters, Desserts, Sides) against Effective Group Capacity.
 */
export function FoodLoadBreakdownChart({
  analysis,
  projectedLoadUnits,
}: FoodLoadBreakdownChartProps) {
  const solidCategories = analysis.categoryBreakdown.filter(
    (c) => c.loadUnits > 0
  );

  const maxScale = Math.max(
    analysis.totalFoodLoad,
    analysis.effectiveGroupCapacity,
    1
  ) * 1.15;

  const capacityLeftPct = Math.min(
    96,
    (analysis.effectiveGroupCapacity / maxScale) * 100
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-[#282C3F]">
          Meal Load by Food Type vs. Group Capacity
        </span>
        <span className="text-[#686B78] tabular-nums">
          Load: <strong className="text-[#282C3F]">{analysis.totalFoodLoad}</strong>{" "}
          / Cap:{" "}
          <strong className="text-[#239B69]">
            {analysis.effectiveGroupCapacity}
          </strong>{" "}
          units
        </span>
      </div>

      {/* Stacked Bar + Capacity Marker */}
      <div className="relative pt-5 pb-1">
        {/* Capacity marker label */}
        <div
          className="absolute top-0 -translate-x-1/2 text-[10px] font-bold text-[#239B69] whitespace-nowrap"
          style={{ left: `${capacityLeftPct}%` }}
        >
          Group Capacity ({analysis.effectiveGroupCapacity})
        </div>

        <div className="relative h-7 w-full rounded-xl bg-[#F4F1EC] overflow-hidden flex">
          {solidCategories.map((cat) => {
            const widthPct = (cat.loadUnits / maxScale) * 100;
            return (
              <div
                key={cat.category}
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: cat.color,
                }}
                title={`${cat.label}: ${cat.loadUnits} units`}
                className="h-full transition-all duration-300 border-r border-white/40 last:border-r-0"
              />
            );
          })}
        </div>

        {/* Vertical dashed capacity marker */}
        <div
          className="absolute top-4 bottom-0 w-0.5 border-l-2 border-dashed border-[#282C3F] pointer-events-none"
          style={{ left: `${capacityLeftPct}%` }}
          aria-hidden="true"
        />
      </div>

      {/* Optional Projected Load Bar */}
      {typeof projectedLoadUnits === "number" &&
        projectedLoadUnits < analysis.totalFoodLoad && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#239B69] font-semibold">
              <span>After selected optimizations</span>
              <span className="tabular-nums">{projectedLoadUnits.toFixed(2)} units</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#F4F1EC] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#239B69] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (projectedLoadUnits / maxScale) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

      {/* Legend */}
      <div className="flex flex-wrap gap-2 pt-1">
        {solidCategories.map((cat) => (
          <span
            key={cat.category}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF9F4] border border-[#EFECE8] px-2.5 py-1 text-[11px] font-medium text-[#282C3F]"
          >
            <span
              className="h-2.5 w-2.5 rounded-xs shrink-0"
              style={{ backgroundColor: cat.color }}
            />
            <span>{cat.label}:</span>
            <strong className="tabular-nums">{cat.loadUnits}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact live meter shown inside Menu and Smart Cart sidebars.
 */
export function LiveWastageMeter({
  analysis,
}: {
  analysis: PortionAnalysisResult;
}) {
  if (analysis.status === "insufficient_info") {
    return (
      <div className="rounded-2xl bg-[#FFF9F4] border border-[#EFECE8] p-3 text-xs text-[#686B78]">
        Add portioned dishes to see live wastage estimate.
      </div>
    );
  }

  const isAbove = analysis.isAboveThreshold;

  return (
    <div
      className={`rounded-2xl border p-3.5 transition-colors ${
        isAbove
          ? "bg-[#FFF0E2]/70 border-[#FC8019]/35"
          : "bg-[#239B69]/8 border-[#239B69]/25"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#282C3F]">
          {isAbove ? (
            <AlertTriangle className="h-3.5 w-3.5 text-[#FC8019]" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-[#239B69]" />
          )}
          <span>Est. Wastage</span>
        </span>
        <span
          className={`text-sm font-extrabold tabular-nums ${
            isAbove ? "text-[#D96508]" : "text-[#239B69]"
          }`}
        >
          {analysis.estimatedWastagePct}%
        </span>
      </div>

      {/* Mini Threshold Bar */}
      <div className="mt-2 relative h-2 w-full rounded-full bg-white overflow-hidden border border-black/5">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isAbove ? "bg-[#FC8019]" : "bg-[#239B69]"
          }`}
          style={{ width: `${Math.min(100, analysis.estimatedWastagePct)}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[#282C3F]"
          style={{ left: `${analysis.wastageThresholdPct}%` }}
          title={`Threshold: ${analysis.wastageThresholdPct}%`}
        />
      </div>

      <p className="mt-1.5 text-[11px] text-[#686B78] leading-snug">
        {isAbove
          ? `Above ${analysis.wastageThresholdPct}% threshold · Optimization suggestions ready`
          : `Within ${analysis.wastageThresholdPct}% threshold for ${analysis.groupSize} (${analysis.hungerLabel})`}
      </p>
    </div>
  );
}
