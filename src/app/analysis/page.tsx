"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import { computeProjectedWastage } from "@/lib/portionwise";
import { formatINR } from "@/lib/utils";
import { usePortionWise } from "@/context/PortionWiseContext";
import { FoodImage } from "@/components/ui/FoodImage";
import { VegBadge } from "@/components/VegBadge";
import { JourneySteps } from "@/components/JourneySteps";
import { DiningContextControls } from "@/components/DiningContextControls";
import {
  FoodLoadBreakdownChart,
  WastageGauge,
} from "@/components/PortionVisualizations";

export default function AnalysisPage() {
  const router = useRouter();
  const {
    menu,
    cart,
    groupSize,
    wastageThresholdPct,
    setWastageThresholdPct,
    analysis,
    checkAction,
    lastAdjustmentSummary,
    updateQuantity,
    changeVariant,
    removeFromCart,
    applyOptimizationPlan,
    keepCurrentOrder,
    subtotal,
    deliveryFee,
    totalAmount,
  } = usePortionWise();

  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showThresholdSlider, setShowThresholdSlider] = useState(false);
  const [deselectedIds, setDeselectedIds] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsAnalyzing(false);
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedSuggestions = useMemo(
    () =>
      analysis.suggestions.filter((s) => !deselectedIds.includes(s.id)),
    [analysis.suggestions, deselectedIds]
  );

  const toggleSuggestion = (id: string) => {
    setDeselectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const projectedWastagePct = useMemo(
    () =>
      computeProjectedWastage(
        analysis.totalFoodLoad,
        analysis.effectiveGroupCapacity,
        selectedSuggestions
      ),
    [analysis.totalFoodLoad, analysis.effectiveGroupCapacity, selectedSuggestions]
  );

  const projectedLoadUnits = useMemo(() => {
    const reduction = selectedSuggestions.reduce(
      (sum, s) => sum + s.loadReduction,
      0
    );
    return Math.max(0, analysis.totalFoodLoad - reduction);
  }, [analysis.totalFoodLoad, selectedSuggestions]);

  const selectedSaving = useMemo(
    () => selectedSuggestions.reduce((sum, s) => sum + s.priceDifference, 0),
    [selectedSuggestions]
  );

  const resolvedItems = cart
    .map((entry) => {
      const item = menu.find((m) => m.id === entry.itemId);
      const variant = item?.variants.find((v) => v.id === entry.variantId);
      if (!item || !variant) return null;
      return { item, variant, quantity: entry.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const handleOptimizeOrder = () => {
    if (selectedSuggestions.length === 0) return;
    applyOptimizationPlan(selectedSuggestions);
    setDeselectedIds([]);
  };

  const handleContinueToCheckout = () => {
    router.push("/confirmation");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8 pb-16">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#686B78] hover:text-[#282C3F] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Order Page</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#EFECE8] px-3 py-1 text-[11px] font-semibold text-[#686B78]">
          <Sparkles className="h-3 w-3 text-[#FC8019]" />
          PortionWise Demo Intelligence · Sample restaurant data
        </span>
      </div>

      <JourneySteps active="analysis" />

      {/* Heading */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#282C3F] tracking-tight">
            Your PortionWise Check
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#686B78]">
            See your estimated food wastage %, adjust or manually de-order items,
            and check how your percentage updates in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowThresholdSlider((v) => !v)}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl bg-white border border-[#E9E6E1] hover:border-[#FC8019] px-3 py-1.5 text-xs font-semibold text-[#282C3F] transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#FC8019]" />
          <span>Prototype Threshold: {wastageThresholdPct}%</span>
        </button>
      </div>

      {/* Prototype Threshold Configurator */}
      {showThresholdSlider && (
        <div className="mb-6 rounded-2xl bg-white border border-[#FC8019]/30 p-4 shadow-xs animate-fade-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#282C3F]">
                Prototype Food Wastage Threshold ({wastageThresholdPct}%)
              </p>
              <p className="text-xs text-[#686B78]">
                If estimated wastage exceeds this threshold, PortionWise
                suggests items to optimize or de-order.
              </p>
            </div>
            <div className="flex items-center gap-3 min-w-[200px]">
              <input
                type="range"
                min={10}
                max={40}
                step={5}
                value={wastageThresholdPct}
                onChange={(e) =>
                  setWastageThresholdPct(Number(e.target.value))
                }
                aria-label="Food wastage threshold percentage"
                className="w-full accent-[#FC8019] cursor-pointer"
              />
              <span className="text-sm font-extrabold text-[#FC8019] tabular-nums w-10 text-right">
                {wastageThresholdPct}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Interactive People & Hunger (1-5) Strip */}
      <section className="mb-6 rounded-3xl bg-white border border-[#EFECE8] p-4 sm:p-5 shadow-xs">
        <DiningContextControls />
      </section>

      {/* Loading State */}
      {isAnalyzing ? (
        <div className="rounded-3xl bg-white border border-[#EFECE8] p-10 sm:p-12 text-center shadow-[0_6px_28px_rgba(40,44,63,0.06)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E2]">
            <div className="h-7 w-7 rounded-full border-3 border-[#FC8019]/25 border-t-[#FC8019] animate-spin" />
          </div>
          <h2 className="mt-5 text-lg font-bold text-[#282C3F]">
            Estimating portion fit &amp; wastage for {groupSize}{" "}
            {groupSize === 1 ? "person" : "people"}…
          </h2>
          <p className="mt-1.5 text-sm text-[#686B78]">
            Evaluating hunger level ({analysis.hungerLevel}/5), food capacity,
            and dish categories.
          </p>
        </div>
      ) : cart.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EFECE8] p-10 text-center">
          <h2 className="text-lg font-bold text-[#282C3F]">
            Your order has no items to analyze
          </h2>
          <p className="mt-1 text-sm text-[#686B78]">
            Head to the menu or Order Page to add food items first.
          </p>
          <Link
            href="/menu"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FC8019] px-5 py-2.5 text-sm font-bold text-white"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-up">
          {/* Visualization Dashboard Card — ALWAYS shows Current Food Wastage % */}
          {analysis.status !== "insufficient_info" && (
            <section className="rounded-3xl bg-white border border-[#EFECE8] p-5 sm:p-7 shadow-[0_6px_24px_rgba(40,44,63,0.05)]">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Wastage Gauge */}
                <div className="md:col-span-5 flex flex-col items-center border-b md:border-b-0 md:border-r border-[#F2EFEA] pb-5 md:pb-0 md:pr-6">
                  <WastageGauge
                    estimatedPct={analysis.estimatedWastagePct}
                    thresholdPct={analysis.wastageThresholdPct}
                  />

                  {analysis.isAboveThreshold &&
                    checkAction !== "adjusted" &&
                    checkAction !== "kept" &&
                    selectedSuggestions.length > 0 && (
                      <div className="mt-2.5 rounded-xl bg-[#239B69]/10 border border-[#239B69]/25 px-3 py-1.5 text-xs font-semibold text-[#282C3F] text-center">
                        If optimized:{" "}
                        <span className="text-[#D96508] font-bold">
                          {analysis.estimatedWastagePct}%
                        </span>{" "}
                        →{" "}
                        <span className="text-[#239B69] font-extrabold">
                          {projectedWastagePct}%
                        </span>
                      </div>
                    )}
                </div>

                {/* Stacked Load Breakdown by Food Type */}
                <div className="md:col-span-7 space-y-4">
                  <FoodLoadBreakdownChart
                    analysis={analysis}
                    projectedLoadUnits={
                      analysis.isAboveThreshold &&
                      checkAction !== "adjusted" &&
                      checkAction !== "kept" &&
                      selectedSuggestions.length > 0
                        ? projectedLoadUnits
                        : undefined
                    }
                  />

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="rounded-xl bg-[#FFF9F4] border border-[#F3E7DA] px-2.5 py-2">
                      <span className="block text-[10px] font-semibold text-[#686B78]">
                        Diners
                      </span>
                      <span className="text-sm font-extrabold text-[#282C3F]">
                        {analysis.groupSize}
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#FFF9F4] border border-[#F3E7DA] px-2.5 py-2">
                      <span className="block text-[10px] font-semibold text-[#686B78]">
                        Hunger (1–5)
                      </span>
                      <span className="text-sm font-extrabold text-[#282C3F]">
                        {analysis.hungerLevel}/5 ({analysis.hungerLabel})
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#FFF9F4] border border-[#F3E7DA] px-2.5 py-2">
                      <span className="block text-[10px] font-semibold text-[#686B78]">
                        Threshold
                      </span>
                      <span className="text-sm font-extrabold text-[#282C3F]">
                        {analysis.wastageThresholdPct}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* STATE A: Customer optimized order */}
          {checkAction === "adjusted" && lastAdjustmentSummary && (
            <section className="rounded-3xl bg-white border-2 border-[#239B69]/35 p-6 sm:p-8 shadow-[0_6px_28px_rgba(35,155,105,0.08)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#239B69]/12 text-[#239B69] shrink-0">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#239B69]">
                      Order Optimized
                    </span>
                    <h2 className="text-xl font-extrabold text-[#282C3F] mt-0.5">
                      Estimated wastage reduced from{" "}
                      {lastAdjustmentSummary.beforeWastagePct}% to{" "}
                      {lastAdjustmentSummary.afterWastagePct}%
                    </h2>
                    <ul className="mt-2 space-y-1 text-sm text-[#686B78]">
                      {lastAdjustmentSummary.appliedLabels.map((lbl, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5 text-[#239B69]" />
                          <span>{lbl}</span>
                        </li>
                      ))}
                    </ul>
                    {lastAdjustmentSummary.savedAmount > 0 && (
                      <p className="mt-2 text-sm font-bold text-[#239B69]">
                        Total saved: {formatINR(lastAdjustmentSummary.savedAmount)}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleContinueToCheckout}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#239B69] hover:bg-[#1d8559] px-6 py-3.5 text-sm font-bold text-white shadow-sm shrink-0 cursor-pointer"
                >
                  <span>Continue to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* STATE B: Customer kept original order */}
          {checkAction === "kept" && (
            <section className="rounded-3xl bg-white border-2 border-[#FC8019]/30 p-6 sm:p-8 shadow-[0_6px_28px_rgba(40,44,63,0.06)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0E2] text-[#FC8019] shrink-0">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
                      Your Choice Respected
                    </span>
                    <h2 className="text-xl font-extrabold text-[#282C3F] mt-0.5">
                      Keeping your original order
                    </h2>
                    <p className="mt-1 text-sm text-[#686B78]">
                      Everything in your cart stays just as you selected—whether
                      you&apos;re extra hungry or planning to save some for
                      later.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleContinueToCheckout}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] px-6 py-3.5 text-sm font-bold text-white shadow-sm shrink-0 cursor-pointer"
                >
                  <span>Continue to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {/* STATE C: Above Wastage Threshold — Suggest Optimize / De-order Plan */}
          {analysis.status === "possible_excess" &&
            checkAction !== "adjusted" &&
            checkAction !== "kept" && (
              <>
                <section className="rounded-3xl bg-white border-2 border-[#FC8019]/35 p-6 sm:p-8 shadow-[0_8px_32px_rgba(252,128,25,0.1)]">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0E2] text-[#FC8019] shrink-0">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-[#FFF0E2] px-3 py-0.5 text-xs font-bold text-[#D96508]">
                        {analysis.estimatedWastagePct}% Current Wastage (Threshold:{" "}
                        {analysis.wastageThresholdPct}%)
                      </span>
                      <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-[#282C3F]">
                        {analysis.headline}
                      </h2>
                      <p className="mt-2 text-sm sm:text-base text-[#686B78] leading-relaxed">
                        {analysis.explanation}
                      </p>
                    </div>
                  </div>
                </section>

                {/* Interactive Optimize / De-order Module */}
                <section className="rounded-3xl bg-white border border-[#EFECE8] p-6 sm:p-8 shadow-[0_8px_30px_rgba(40,44,63,0.08)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#F2EFEA]">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
                        Optimize Module · Suggestions Only
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#282C3F]">
                        Suggested items to adjust or de-order
                      </h3>
                      <p className="text-xs text-[#686B78] mt-0.5">
                        Apply these suggestions or manually de-order items in
                        your order list below to check the updated percentage.
                      </p>
                    </div>
                    {selectedSaving > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#239B69]/12 px-4 py-1.5 text-sm font-extrabold text-[#239B69] shrink-0">
                        <span>Potential saving: {formatINR(selectedSaving)}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 space-y-3">
                    {analysis.suggestions.map((s) => {
                      const isChecked = !deselectedIds.includes(s.id);
                      const isDeorder = s.actionType === "deorder_item";

                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleSuggestion(s.id)}
                          className={`w-full text-left rounded-2xl border p-4 transition-all flex items-start sm:items-center justify-between gap-4 cursor-pointer ${
                            isChecked
                              ? "border-[#239B69]/50 bg-[#239B69]/5"
                              : "border-[#E9E6E1] bg-white opacity-70 hover:opacity-100"
                          }`}
                        >
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                            <span
                              className={`mt-0.5 sm:mt-0 flex h-5 w-5 items-center justify-center rounded-md border shrink-0 transition-colors ${
                                isChecked
                                  ? "bg-[#239B69] border-[#239B69] text-white"
                                  : "bg-white border-[#C9C3BA]"
                              }`}
                            >
                              {isChecked && <Check className="h-3.5 w-3.5" />}
                            </span>

                            <div className="h-14 w-14 rounded-xl overflow-hidden border border-[#EFECE8] shrink-0">
                              <FoodImage src={s.itemImage} alt={s.itemName} />
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                    isDeorder
                                      ? "bg-[#FFF0E2] text-[#D96508]"
                                      : "bg-[#239B69]/12 text-[#239B69]"
                                  }`}
                                >
                                  {isDeorder
                                    ? "De-order suggestion"
                                    : s.actionType === "downsize_variant"
                                    ? "Portion swap"
                                    : "Quantity trim"}
                                </span>
                                <span className="text-sm sm:text-base font-bold text-[#282C3F]">
                                  {s.summaryLabel}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-[#686B78]">
                                {s.reason}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="block text-sm font-extrabold text-[#239B69] tabular-nums">
                              -{formatINR(s.priceDifference)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#686B78]">
                              {isDeorder && <Trash2 className="h-3 w-3" />}
                              {isChecked ? "Selected" : "Skipped"}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      disabled={selectedSuggestions.length === 0}
                      onClick={handleOptimizeOrder}
                      className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-6 text-sm sm:text-base font-bold transition-all ${
                        selectedSuggestions.length > 0
                          ? "bg-[#FC8019] hover:bg-[#e56d0b] text-white shadow-sm hover:shadow cursor-pointer"
                          : "bg-[#EFECE8] text-[#9A9CA6] cursor-not-allowed"
                      }`}
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>
                        Optimize Order (
                        {analysis.estimatedWastagePct}% → {projectedWastagePct}%)
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={keepCurrentOrder}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#FFF9F4] border border-[#D9D4CC] py-3.5 px-6 text-sm sm:text-base font-bold text-[#282C3F] transition-colors cursor-pointer"
                    >
                      <span>Keep My Current Order</span>
                    </button>
                  </div>
                </section>
              </>
            )}

          {/* STATE D: Looks Good */}
          {analysis.status === "looks_good" &&
            checkAction !== "adjusted" &&
            checkAction !== "kept" && (
              <section className="rounded-3xl bg-white border-2 border-[#239B69]/30 p-6 sm:p-8 shadow-[0_6px_28px_rgba(35,155,105,0.08)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#239B69]/12 text-[#239B69] shrink-0">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-[#239B69]/12 px-3 py-0.5 text-xs font-bold text-[#239B69]">
                        Within {analysis.wastageThresholdPct}% Wastage Threshold
                      </span>
                      <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-[#282C3F]">
                        {analysis.headline}
                      </h2>
                      <p className="mt-1.5 text-sm sm:text-base text-[#686B78] leading-relaxed">
                        {analysis.explanation}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueToCheckout}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#239B69] hover:bg-[#1d8559] px-6 py-3.5 text-sm font-bold text-white shadow-sm shrink-0 cursor-pointer"
                  >
                    <span>Continue to Checkout</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </section>
            )}

          {/* STATE E: Insufficient Serving Information */}
          {analysis.status === "insufficient_info" &&
            checkAction !== "adjusted" &&
            checkAction !== "kept" && (
              <section className="rounded-3xl bg-white border border-[#E9E6E1] p-6 sm:p-8 shadow-[0_4px_20px_rgba(40,44,63,0.05)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF9F4] border border-[#EFECE8] text-[#686B78] shrink-0">
                      <Info className="h-6 w-6 text-[#FC8019]" />
                    </div>
                    <div>
                      <span className="inline-flex items-center rounded-full bg-[#FFF9F4] border border-[#EFECE8] px-3 py-0.5 text-xs font-bold text-[#686B78]">
                        Estimate Unavailable
                      </span>
                      <h2 className="mt-1.5 text-xl font-extrabold text-[#282C3F]">
                        {analysis.headline}
                      </h2>
                      <p className="mt-1.5 text-sm text-[#686B78] leading-relaxed">
                        {analysis.explanation}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueToCheckout}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] px-6 py-3.5 text-sm font-bold text-white shadow-sm shrink-0 cursor-pointer"
                  >
                    <span>Continue to Checkout</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </section>
            )}

          {/* Interactive Manual De-order & Order Adjustment Card */}
          <section className="rounded-3xl bg-white border border-[#EFECE8] p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F2EFEA]">
              <div>
                <h3 className="text-base font-bold text-[#282C3F]">
                  {checkAction === "adjusted"
                    ? "Revised Order · Adjust Manually Anytime"
                    : "Manual Order Control · De-order or Adjust Items"}
                </h3>
                <p className="text-xs text-[#686B78]">
                  Change pack size, reduce quantity, or remove any item to
                  re-check your food wastage percentage live.
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#282C3F] tabular-nums shrink-0">
                Total: {formatINR(totalAmount)}
              </span>
            </div>

            <div className="mt-3 divide-y divide-[#F5F2ED]">
              {resolvedItems.map(({ item, variant, quantity }) => (
                <div
                  key={`${item.id}-${variant.id}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="h-12 w-12 rounded-xl overflow-hidden border border-[#EFECE8] shrink-0">
                      <FoodImage src={item.image} alt={item.name} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <VegBadge isVeg={item.isVeg} />
                        <span className="font-bold text-sm text-[#282C3F] truncate">
                          {item.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#686B78] mt-0.5">
                        {variant.label}
                        {variant.servingRange
                          ? ` · Serves ${variant.servingRange.label}`
                          : ""}
                      </p>

                      {item.variants.length > 1 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.variants.map((v) => {
                            const active = v.id === variant.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() =>
                                  changeVariant(item.id, variant.id, v.id)
                                }
                                className={`rounded-lg px-2 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                                  active
                                    ? "bg-[#FFF0E2] border-[#FC8019] text-[#282C3F]"
                                    : "bg-white border-[#E9E6E1] text-[#686B78] hover:border-[#FC8019]"
                                }`}
                              >
                                {v.shortLabel} ({formatINR(v.price)})
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="inline-flex items-center rounded-xl border border-[#E2DDD5] bg-[#FFF9F4]/60 px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, variant.id, quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-1 rounded-lg text-[#282C3F] hover:bg-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold text-[#282C3F] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, variant.id, quantity + 1)
                        }
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-1 rounded-lg text-[#239B69] hover:bg-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="font-bold text-sm text-[#282C3F] tabular-nums w-16 text-right">
                      {formatINR(variant.price * quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id, variant.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EFECE8] hover:border-[#D94F3D]/40 hover:bg-[#D94F3D]/5 px-2.5 py-1.5 text-xs font-semibold text-[#686B78] hover:text-[#D94F3D] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>De-order</span>
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#686B78]">
                <span>
                  Subtotal {formatINR(subtotal)} + Delivery fee (demo){" "}
                  {formatINR(deliveryFee)}
                </span>
                <button
                  type="button"
                  onClick={handleContinueToCheckout}
                  className="inline-flex items-center gap-1.5 font-bold text-[#FC8019] hover:underline self-start sm:self-auto cursor-pointer"
                >
                  <span>Proceed to Confirmation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* Expandable Transparency Section */}
          <section className="rounded-2xl bg-white border border-[#EFECE8] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowHowItWorks((prev) => !prev)}
              aria-expanded={showHowItWorks}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FFF9F4]/60 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-[#282C3F]">
                <Info className="h-4 w-4 text-[#FC8019]" />
                <span>How did PortionWise decide?</span>
              </span>
              {showHowItWorks ? (
                <ChevronUp className="h-4 w-4 text-[#686B78]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#686B78]" />
              )}
            </button>

            {showHowItWorks && (
              <div className="px-5 pb-5 pt-1 border-t border-[#F2EFEA] space-y-3 text-sm text-[#686B78]">
                <p className="leading-relaxed">
                  We compare restaurant-provided serving capacities, your group
                  size, hunger level (1–5), and food-type weights (main course,
                  starters, desserts, sides) against the prototype{" "}
                  {analysis.wastageThresholdPct}% wastage threshold. These are
                  estimates, not guarantees.
                </p>
                <ul className="space-y-1.5 text-xs bg-[#FFF9F4] rounded-xl p-3.5 border border-[#F3E7DA] text-[#282C3F]">
                  {analysis.reasoningPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#FC8019] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <div className="flex items-center justify-center gap-2 text-xs text-[#686B78] text-center">
            <ShieldCheck className="h-4 w-4 text-[#239B69] shrink-0" />
            <span>
              Your choice is always yours. PortionWise never changes your order
              without permission.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
