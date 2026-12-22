import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

type JourneyStepKey = "menu" | "cart" | "analysis" | "confirmation" | "feedback";

const STEPS: { key: JourneyStepKey; label: string; href: string }[] = [
  { key: "menu", label: "Menu & Preferences", href: "/menu" },
  { key: "cart", label: "Order Page", href: "/cart" },
  { key: "analysis", label: "PortionWise", href: "/analysis" },
  { key: "confirmation", label: "Confirmed", href: "/confirmation" },
  { key: "feedback", label: "Feedback", href: "/feedback" },
];

export function JourneySteps({ active }: { active: JourneyStepKey }) {
  const activeIdx = STEPS.findIndex((s) => s.key === active);

  return (
    <nav aria-label="Order journey progress" className="mb-6">
      <ol className="flex items-center justify-between sm:justify-start sm:gap-3 overflow-x-auto pb-1">
        {STEPS.map((step, index) => {
          const isDone = index < activeIdx;
          const isCurrent = index === activeIdx;
          return (
            <li key={step.key} className="flex items-center gap-2 shrink-0">
              <Link
                href={step.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isCurrent
                    ? "bg-[#FC8019] text-white shadow-xs"
                    : isDone
                    ? "bg-[#239B69]/12 text-[#239B69] hover:bg-[#239B69]/20"
                    : "bg-white text-[#686B78] border border-[#EFECE8] hover:border-[#FC8019]/40"
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <span className="tabular-nums">{index + 1}.</span>
                )}
                <span>{step.label}</span>
              </Link>
              {index < STEPS.length - 1 && (
                <span className="hidden sm:inline-block h-px w-4 bg-[#E5DFD7]" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
