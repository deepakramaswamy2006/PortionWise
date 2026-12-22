import { DEFAULT_WASTAGE_THRESHOLD_PCT, HUNGER_LEVELS } from "./data";
import {
  CartItem,
  CategoryLoadBreakdown,
  DishCategory,
  FeedbackOptionId,
  HungerLevel,
  MenuItem,
  OptimizationSuggestion,
  PortionAnalysisResult,
  PortionVariant,
} from "./types";

interface ResolvedCartLine {
  item: MenuItem;
  variant: PortionVariant;
  quantity: number;
  unitLoad: number;
  totalLoad: number;
}

const CATEGORY_WEIGHT: Record<DishCategory, number> = {
  main: 1.0,
  starter: 0.35,
  dessert: 0.3,
  side: 0.15,
  beverage: 0.0,
};

const CATEGORY_META: Record<
  DishCategory,
  { label: string; color: string }
> = {
  main: { label: "Main Course", color: "#FC8019" },
  starter: { label: "Starters", color: "#F5A623" },
  dessert: { label: "Desserts", color: "#8E5CF6" },
  side: { label: "Sides", color: "#239B69" },
  beverage: { label: "Beverages", color: "#94A3B8" },
};

const CAPACITY_PER_PERSON = 1.35;

export function getHungerConfig(level: HungerLevel) {
  return (
    HUNGER_LEVELS.find((h) => h.level === level) ?? HUNGER_LEVELS[2]
  );
}

function getVariantLoad(category: DishCategory, variant: PortionVariant): number {
  if (!variant.servingRange) return 0;
  const avg = (variant.servingRange.min + variant.servingRange.max) / 2;
  return avg * CATEGORY_WEIGHT[category];
}

function resolveCartLines(
  cart: CartItem[],
  menu: MenuItem[]
): ResolvedCartLine[] {
  const resolved: ResolvedCartLine[] = [];
  for (const entry of cart) {
    const item = menu.find((m) => m.id === entry.itemId);
    if (!item) continue;
    const variant = item.variants.find((v) => v.id === entry.variantId);
    if (!variant || entry.quantity <= 0) continue;
    const unitLoad = getVariantLoad(item.category, variant);
    resolved.push({
      item,
      variant,
      quantity: entry.quantity,
      unitLoad,
      totalLoad: unitLoad * entry.quantity,
    });
  }
  return resolved;
}

function calcWastagePct(totalLoad: number, capacity: number): number {
  if (totalLoad <= 0) return 0;
  const excess = Math.max(0, totalLoad - capacity);
  return Math.round((excess / totalLoad) * 100);
}

function findBestAlternativeVariant(
  item: MenuItem,
  currentVariant: PortionVariant,
  targetGroupSize: number,
  currentTotalLoad: number,
  effectiveCapacity: number
): PortionVariant | null {
  const smallerVariants = item.variants
    .filter(
      (v) =>
        v.id !== currentVariant.id &&
        v.price < currentVariant.price &&
        v.servingRange !== null
    )
    .sort((a, b) => b.price - a.price); // largest smaller option first

  if (smallerVariants.length === 0) return null;

  const currentUnitLoad = getVariantLoad(item.category, currentVariant);

  // Pick the largest smaller variant that brings total load <= effectiveCapacity * 1.25 (<= 20% wastage)
  for (const candidate of smallerVariants) {
    const candidateLoad = getVariantLoad(item.category, candidate);
    const projectedLoad = currentTotalLoad - (currentUnitLoad - candidateLoad);
    if (calcWastagePct(projectedLoad, effectiveCapacity) <= DEFAULT_WASTAGE_THRESHOLD_PCT) {
      return candidate;
    }
  }

  // Otherwise prefer one covering targetGroupSize or the smallest available
  const fitBySize = smallerVariants.find(
    (v) =>
      v.servingRange &&
      targetGroupSize >= v.servingRange.min &&
      targetGroupSize <= v.servingRange.max
  );
  if (fitBySize) return fitBySize;

  return smallerVariants[smallerVariants.length - 1];
}

export function computeProjectedWastage(
  totalFoodLoad: number,
  effectiveGroupCapacity: number,
  selectedSuggestions: OptimizationSuggestion[]
): number {
  const reduced = selectedSuggestions.reduce((sum, s) => sum + s.loadReduction, 0);
  const newLoad = Math.max(0, totalFoodLoad - reduced);
  return calcWastagePct(newLoad, effectiveGroupCapacity);
}

export function analyzePortions(
  cart: CartItem[],
  groupSize: number,
  menu: MenuItem[],
  previousFeedback: FeedbackOptionId | null = null,
  hungerLevel: HungerLevel = 3,
  wastageThresholdPct: number = DEFAULT_WASTAGE_THRESHOLD_PCT
): PortionAnalysisResult {
  const hungerCfg = getHungerConfig(hungerLevel);
  const hasPreviousLeftoverSignal =
    previousFeedback === "unwanted_leftovers";
  const feedbackFactor = hasPreviousLeftoverSignal ? 0.92 : 1.0;

  const effectiveGroupCapacity = Number(
    (
      groupSize *
      CAPACITY_PER_PERSON *
      hungerCfg.multiplier *
      feedbackFactor
    ).toFixed(2)
  );

  const lines = resolveCartLines(cart, menu);

  if (lines.length === 0) {
    return {
      status: "insufficient_info",
      headline: "Not enough portion information for a confident suggestion.",
      explanation:
        "Add dishes with restaurant serving estimates to your cart so PortionWise can estimate portion fit and food wastage.",
      groupSize,
      hungerLevel,
      hungerLabel: hungerCfg.label,
      hungerMultiplier: hungerCfg.multiplier,
      wastageThresholdPct,
      estimatedWastagePct: 0,
      projectedWastagePct: 0,
      isAboveThreshold: false,
      effectiveGroupCapacity,
      totalFoodLoad: 0,
      excessLoad: 0,
      categoryBreakdown: [],
      mainServingsMin: 0,
      mainServingsMax: 0,
      starterServingsMin: 0,
      starterServingsMax: 0,
      starterCount: 0,
      sideCount: 0,
      dessertCount: 0,
      hasPreviousLeftoverSignal,
      suggestions: [],
      totalPotentialSaving: 0,
      reasoningPoints: [
        "Your cart currently has no food items to evaluate.",
      ],
    };
  }

  const mainLines = lines.filter((l) => l.item.category === "main");
  const starterLines = lines.filter((l) => l.item.category === "starter");
  const sideLines = lines.filter((l) => l.item.category === "side");
  const dessertLines = lines.filter((l) => l.item.category === "dessert");

  const portionedLines = lines.filter(
    (l) => l.variant.servingRange !== null && CATEGORY_WEIGHT[l.item.category] > 0
  );

  const mainServingsMin = mainLines.reduce(
    (sum, l) => sum + (l.variant.servingRange?.min ?? 0) * l.quantity,
    0
  );
  const mainServingsMax = mainLines.reduce(
    (sum, l) => sum + (l.variant.servingRange?.max ?? 0) * l.quantity,
    0
  );
  const starterServingsMin = starterLines.reduce(
    (sum, l) => sum + (l.variant.servingRange?.min ?? 0) * l.quantity,
    0
  );
  const starterServingsMax = starterLines.reduce(
    (sum, l) => sum + (l.variant.servingRange?.max ?? 0) * l.quantity,
    0
  );

  const starterCount = starterLines.reduce((sum, l) => sum + l.quantity, 0);
  const sideCount = sideLines.reduce((sum, l) => sum + l.quantity, 0);
  const dessertCount = dessertLines.reduce((sum, l) => sum + l.quantity, 0);

  // Build category breakdown for visualizations
  const categoriesOrder: DishCategory[] = [
    "main",
    "starter",
    "dessert",
    "side",
    "beverage",
  ];
  const categoryBreakdown: CategoryLoadBreakdown[] = categoriesOrder
    .map((cat) => {
      const catLines = lines.filter((l) => l.item.category === cat);
      const loadUnits = Number(
        catLines.reduce((sum, l) => sum + l.totalLoad, 0).toFixed(2)
      );
      const itemCount = catLines.reduce((sum, l) => sum + l.quantity, 0);
      return {
        category: cat,
        label: CATEGORY_META[cat].label,
        loadUnits,
        itemCount,
        color: CATEGORY_META[cat].color,
      };
    })
    .filter((b) => b.itemCount > 0);

  // Insufficient portion info (e.g., beverages only)
  if (portionedLines.length === 0) {
    return {
      status: "insufficient_info",
      headline: "Not enough portion information for a confident suggestion.",
      explanation:
        "The items currently in your cart do not carry solid-food serving estimates, so PortionWise cannot calculate an estimated wastage percentage.",
      groupSize,
      hungerLevel,
      hungerLabel: hungerCfg.label,
      hungerMultiplier: hungerCfg.multiplier,
      wastageThresholdPct,
      estimatedWastagePct: 0,
      projectedWastagePct: 0,
      isAboveThreshold: false,
      effectiveGroupCapacity,
      totalFoodLoad: 0,
      excessLoad: 0,
      categoryBreakdown,
      mainServingsMin: 0,
      mainServingsMax: 0,
      starterServingsMin: 0,
      starterServingsMax: 0,
      starterCount,
      sideCount,
      dessertCount,
      hasPreviousLeftoverSignal,
      suggestions: [],
      totalPotentialSaving: 0,
      reasoningPoints: [
        `Selected group size: ${groupSize} ${groupSize === 1 ? "person" : "people"} (${hungerCfg.label} hunger).`,
        "No main dishes, starters, or portion-estimated items were found in the cart.",
        "Beverages are excluded from solid food wastage estimates.",
      ],
    };
  }

  const totalFoodLoad = Number(
    portionedLines.reduce((sum, l) => sum + l.totalLoad, 0).toFixed(2)
  );
  const excessLoad = Number(
    Math.max(0, totalFoodLoad - effectiveGroupCapacity).toFixed(2)
  );
  const estimatedWastagePct = calcWastagePct(
    totalFoodLoad,
    effectiveGroupCapacity
  );
  const isAboveThreshold = estimatedWastagePct > wastageThresholdPct;

  // Build optimization / de-order suggestions when above wastage threshold
  const suggestions: OptimizationSuggestion[] = [];
  let workingLoad = totalFoodLoad;
  const workingQuantities = new Map<string, number>();
  for (const line of lines) {
    workingQuantities.set(`${line.item.id}::${line.variant.id}`, line.quantity);
  }

  if (isAboveThreshold) {
    // 1. First try downsizing single-quantity main dish variants (preserves dish variety)
    for (const line of mainLines) {
      if (calcWastagePct(workingLoad, effectiveGroupCapacity) <= wastageThresholdPct) {
        break;
      }
      if (line.quantity === 1) {
        const smaller = findBestAlternativeVariant(
          line.item,
          line.variant,
          groupSize,
          workingLoad,
          effectiveGroupCapacity
        );
        if (smaller) {
          const smallerLoad = getVariantLoad(line.item.category, smaller);
          const loadReduction = Number((line.unitLoad - smallerLoad).toFixed(2));
          if (loadReduction > 0) {
            workingLoad = Math.max(0, workingLoad - loadReduction);
            suggestions.push({
              id: `downsize-${line.item.id}-${line.variant.id}`,
              actionType: "downsize_variant",
              itemId: line.item.id,
              itemName: line.item.name,
              itemCategory: line.item.category,
              itemImage: line.item.image,
              currentVariant: line.variant,
              suggestedVariant: smaller,
              currentQuantity: 1,
              suggestedQuantity: 1,
              loadReduction,
              priceDifference: line.variant.price - smaller.price,
              summaryLabel: `Switch ${line.item.name} (${line.variant.shortLabel} → ${smaller.shortLabel})`,
              reason: `Downsizes main pack from ${line.variant.servingRange?.label ?? line.variant.shortLabel} to ${smaller.servingRange?.label ?? smaller.shortLabel} while keeping the dish.`,
            });
          }
        }
      }
    }

    // 2. Next, reduce duplicate quantities (desserts/starters/sides first, then mains)
    const qtyReductionPriority = [
      ...dessertLines,
      ...starterLines,
      ...sideLines,
      ...mainLines,
    ];
    for (const line of qtyReductionPriority) {
      if (calcWastagePct(workingLoad, effectiveGroupCapacity) <= wastageThresholdPct) {
        break;
      }
      if (line.quantity > 1 && line.unitLoad > 0) {
        let targetQty = line.quantity;
        while (
          targetQty > 1 &&
          calcWastagePct(workingLoad, effectiveGroupCapacity) > wastageThresholdPct
        ) {
          targetQty -= 1;
          workingLoad = Math.max(0, workingLoad - line.unitLoad);
        }
        if (targetQty < line.quantity) {
          const removedUnits = line.quantity - targetQty;
          const loadReduction = Number((line.unitLoad * removedUnits).toFixed(2));
          workingQuantities.set(`${line.item.id}::${line.variant.id}`, targetQty);
          suggestions.push({
            id: `reduce-${line.item.id}-${line.variant.id}`,
            actionType: "reduce_quantity",
            itemId: line.item.id,
            itemName: line.item.name,
            itemCategory: line.item.category,
            itemImage: line.item.image,
            currentVariant: line.variant,
            suggestedVariant: line.variant,
            currentQuantity: line.quantity,
            suggestedQuantity: targetQty,
            loadReduction,
            priceDifference: line.variant.price * removedUnits,
            summaryLabel: `Reduce ${line.item.name} (${line.quantity} → ${targetQty})`,
            reason: `Trimming duplicate ${CATEGORY_META[line.item.category].label.toLowerCase()} quantity reduces excess without removing the dish.`,
          });
        }
      }
    }

    // 3. If still above threshold, suggest de-ordering optional extra items (desserts/sides/starters; keep at least 1 item)
    const deorderCandidates = [
      ...dessertLines,
      ...sideLines,
      ...starterLines,
    ];
    let remainingTotalItems = Array.from(workingQuantities.values()).reduce(
      (a, b) => a + b,
      0
    );

    for (const line of deorderCandidates) {
      if (calcWastagePct(workingLoad, effectiveGroupCapacity) <= wastageThresholdPct) {
        break;
      }
      if (remainingTotalItems <= 1) break;
      const key = `${line.item.id}::${line.variant.id}`;
      const currentQty = workingQuantities.get(key) ?? line.quantity;
      if (currentQty <= 0 || line.unitLoad <= 0) continue;

      // Skip if already has a reduce suggestion (avoid conflicting actions on same line)
      const alreadyReduced = suggestions.some(
        (s) => s.itemId === line.item.id && s.currentVariant.id === line.variant.id
      );
      if (alreadyReduced) continue;

      const loadReduction = Number((line.unitLoad * currentQty).toFixed(2));
      workingLoad = Math.max(0, workingLoad - loadReduction);
      remainingTotalItems -= currentQty;

      suggestions.push({
        id: `deorder-${line.item.id}-${line.variant.id}`,
        actionType: "deorder_item",
        itemId: line.item.id,
        itemName: line.item.name,
        itemCategory: line.item.category,
        itemImage: line.item.image,
        currentVariant: line.variant,
        suggestedVariant: null,
        currentQuantity: currentQty,
        suggestedQuantity: 0,
        loadReduction,
        priceDifference: line.variant.price * currentQty,
        summaryLabel: `De-order ${line.item.name} (${line.variant.shortLabel})`,
        reason: `Optional ${CATEGORY_META[line.item.category].label.toLowerCase()} pushes total meal load above the ${wastageThresholdPct}% wastage threshold.`,
      });
    }
  }

  const projectedWastagePct = calcWastagePct(workingLoad, effectiveGroupCapacity);
  const totalPotentialSaving = suggestions.reduce(
    (sum, s) => sum + s.priceDifference,
    0
  );

  const reasoningPoints = [
    `Diners & appetite: ${groupSize} ${groupSize === 1 ? "person" : "people"} at Hunger ${hungerLevel}/5 (${hungerCfg.label}, ${hungerCfg.multiplier}× capacity).`,
    `Effective group capacity: ${effectiveGroupCapacity} meal units vs. ordered food load: ${totalFoodLoad} units.`,
    `Food types included: ${categoryBreakdown.map((c) => `${c.itemCount} ${c.label}`).join(", ")}.`,
    `Estimated wastage: ${estimatedWastagePct}% (prototype threshold: ${wastageThresholdPct}%).`,
    ...(hasPreviousLeftoverSignal
      ? [
          "Adjusted capacity slightly (-8%) due to previous unwanted leftovers feedback.",
        ]
      : []),
  ];

  if (isAboveThreshold && suggestions.length > 0) {
    const primaryBiryani = suggestions.find(
      (s) =>
        s.itemId === "chicken-dum-biryani" &&
        s.currentVariant.id === "biryani-1kg" &&
        groupSize === 3 &&
        hungerLevel === 3 &&
        starterCount >= 2 &&
        suggestions.length === 1
    );

    const explanation = primaryBiryani
      ? "Your 1 kg biryani family pack is listed as serving approximately 4–5 people, while your selected group size is 3 (Normal hunger). With two starters included, estimated food wastage is " +
        `${estimatedWastagePct}%—above the ${wastageThresholdPct}% prototype threshold.`
      : `Based on ${groupSize} ${groupSize === 1 ? "person" : "people"} (${hungerCfg.label} hunger), your current selection carries an estimated ${estimatedWastagePct}% food wastage risk—above the ${wastageThresholdPct}% threshold. Review the suggested adjustments below; you stay in full control.`;

    return {
      status: "possible_excess",
      headline: "Possible excess quantity detected",
      explanation,
      groupSize,
      hungerLevel,
      hungerLabel: hungerCfg.label,
      hungerMultiplier: hungerCfg.multiplier,
      wastageThresholdPct,
      estimatedWastagePct,
      projectedWastagePct,
      isAboveThreshold: true,
      effectiveGroupCapacity,
      totalFoodLoad,
      excessLoad,
      categoryBreakdown,
      mainServingsMin,
      mainServingsMax,
      starterServingsMin,
      starterServingsMax,
      starterCount,
      sideCount,
      dessertCount,
      hasPreviousLeftoverSignal,
      suggestions,
      totalPotentialSaving,
      reasoningPoints,
    };
  }

  return {
    status: "looks_good",
    headline: "Looks good for your group",
    explanation: `For ${groupSize} ${groupSize === 1 ? "person" : "people"} at ${hungerCfg.label.toLowerCase()} hunger (${hungerLevel}/5), your estimated food wastage is ${estimatedWastagePct}%, which is within the ${wastageThresholdPct}% threshold.`,
    groupSize,
    hungerLevel,
    hungerLabel: hungerCfg.label,
    hungerMultiplier: hungerCfg.multiplier,
    wastageThresholdPct,
    estimatedWastagePct,
    projectedWastagePct: estimatedWastagePct,
    isAboveThreshold: false,
    effectiveGroupCapacity,
    totalFoodLoad,
    excessLoad,
    categoryBreakdown,
    mainServingsMin,
    mainServingsMax,
    starterServingsMin,
    starterServingsMax,
    starterCount,
    sideCount,
    dessertCount,
    hasPreviousLeftoverSignal,
    suggestions: [],
    totalPotentialSaving: 0,
    reasoningPoints,
  };
}
