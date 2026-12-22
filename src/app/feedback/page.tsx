"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Info,
  PackageCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { FeedbackOptionId } from "@/lib/types";
import { usePortionWise } from "@/context/PortionWiseContext";
import { JourneySteps } from "@/components/JourneySteps";

interface FeedbackOptionConfig {
  id: FeedbackOptionId;
  label: string;
  helper: string;
  badge?: string;
}

const FEEDBACK_OPTIONS: FeedbackOptionConfig[] = [
  {
    id: "finished",
    label: "Everything finished.",
    helper: "The portion size matched your group's appetite nicely.",
  },
  {
    id: "little_left",
    label: "A little food remained.",
    helper: "Slightly generous, close to the right amount.",
  },
  {
    id: "saved_for_later",
    label: "Some food was saved for later.",
    helper:
      "Intentional storage for a later meal—never classified as food waste.",
    badge: "Not waste",
  },
  {
    id: "unwanted_leftovers",
    label: "Unwanted leftovers remained.",
    helper:
      "Recorded as a self-reported signal to suggest tighter portions next time.",
  },
];

export default function FeedbackPage() {
  const router = useRouter();
  const { submitFeedback, restartDemo } = usePortionWise();

  const [selected, setSelected] = useState<FeedbackOptionId | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!selected) return;
    submitFeedback(selected);
    setIsSubmitted(true);
  };

  const handleSkip = () => {
    setIsSubmitted(true);
  };

  const handleRestartDemo = () => {
    restartDemo();
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-6 sm:py-10 pb-16">
      <JourneySteps active="feedback" />

      {!isSubmitted ? (
        <div className="rounded-3xl bg-white border border-[#EFECE8] p-6 sm:p-8 shadow-[0_8px_32px_rgba(40,44,63,0.06)] animate-fade-up">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E2] px-3 py-1 text-xs font-bold text-[#D96508]">
            <Sparkles className="h-3.5 w-3.5 text-[#FC8019]" />
            <span>Optional Post-Meal Check-In</span>
          </div>

          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#282C3F]">
            How was your meal?
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[#686B78]">
            Your feedback helps us make better portion recommendations.
          </p>

          <div
            className="mt-6 space-y-3"
            role="radiogroup"
            aria-label="Meal leftover feedback"
          >
            {FEEDBACK_OPTIONS.map((option) => {
              const isSelected = selected === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelected(option.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#FC8019] bg-[#FFF0E2]/70 shadow-xs"
                      : "border-[#E9E6E1] bg-white hover:border-[#FC8019]/50 hover:bg-[#FFF9F4]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#282C3F] text-sm sm:text-base">
                      {option.label}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {option.badge && (
                        <span className="rounded-full bg-[#239B69]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#239B69]">
                          {option.badge}
                        </span>
                      )}
                      <span
                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected
                            ? "border-[#FC8019] bg-[#FC8019]"
                            : "border-[#D4CFC7]"
                        }`}
                      >
                        {isSelected && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[#686B78]">{option.helper}</p>
                </button>
              );
            })}
          </div>

          {/* Core Principle Callout */}
          <div className="mt-5 rounded-2xl bg-[#239B69]/8 border border-[#239B69]/20 p-4 flex items-start gap-3">
            <PackageCheck className="h-5 w-5 text-[#239B69] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#282C3F] leading-relaxed">
              <p className="font-bold">
                Food saved for later is not counted as food waste.
              </p>
              {selected === "saved_for_later" && (
                <p className="mt-1 text-[#239B69] font-medium">
                  Noted as intentional storage for a future meal—thank you for
                  putting extra food to good use!
                </p>
              )}
              {selected === "unwanted_leftovers" && (
                <p className="mt-1 text-[#686B78]">
                  Captured as a self-reported feedback signal in this demo
                  session so PortionWise can offer tighter portion suggestions
                  next time.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={!selected}
              onClick={handleSubmit}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-6 text-sm sm:text-base font-bold transition-all ${
                selected
                  ? "bg-[#FC8019] hover:bg-[#e56d0b] text-white shadow-sm cursor-pointer"
                  : "bg-[#EFECE8] text-[#9A9CA6] cursor-not-allowed"
              }`}
            >
              <span>Submit Feedback</span>
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center justify-center rounded-xl bg-white hover:bg-[#FFF9F4] border border-[#E9E6E1] py-3.5 px-6 text-sm font-semibold text-[#686B78] hover:text-[#282C3F] transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-[#EFECE8] p-8 sm:p-10 text-center shadow-[0_8px_32px_rgba(40,44,63,0.06)] animate-fade-up">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#239B69]/12 text-[#239B69]">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#282C3F]">
            Thank you! Your feedback will help improve PortionWise.
          </h1>

          {selected === "saved_for_later" && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#239B69]/10 px-4 py-2 text-xs font-semibold text-[#239B69]">
              <Info className="h-4 w-4" />
              <span>
                Saved-for-later food was recorded as intentional storage, not
                food waste.
              </span>
            </div>
          )}

          {selected === "unwanted_leftovers" && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FFF0E2] px-4 py-2 text-xs font-semibold text-[#D96508]">
              <Info className="h-4 w-4" />
              <span>
                Self-reported leftover signal recorded for demo recommendations.
              </span>
            </div>
          )}

          <p className="mt-3 text-sm text-[#686B78] max-w-md mx-auto">
            You&apos;ve completed the PortionWise customer journey—from food
            discovery and Smart Cart to transparent portion advice and post-meal
            learning.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestartDemo}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FC8019] hover:bg-[#e56d0b] py-3.5 px-7 text-sm sm:text-base font-bold text-white shadow-sm transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart Demo</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
