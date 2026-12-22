"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_WASTAGE_THRESHOLD_PCT,
  DEMO_DELIVERY_FEE,
  DEMO_PRESET_CART,
  DEMO_PRESET_GROUP_SIZE,
  DEMO_PRESET_HUNGER_LEVEL,
} from "@/lib/data";
import { demoRestaurantAdapter } from "@/lib/mcp-adapter";
import {
  analyzePortions,
  computeProjectedWastage,
} from "@/lib/portionwise";
import {
  CartItem,
  CuisineFilterCategory,
  FeedbackOptionId,
  HungerLevel,
  MenuItem,
  OptimizationSuggestion,
  OrderCheckAction,
  PortionAnalysisResult,
  Restaurant,
} from "@/lib/types";

const STORAGE_KEY = "portionwise_demo_state_v2";

interface AdjustmentSummary {
  appliedLabels: string[];
  savedAmount: number;
  beforeWastagePct: number;
  afterWastagePct: number;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "info";
}

interface PersistedState {
  cart: CartItem[];
  groupSize: number;
  hungerLevel: HungerLevel;
  wastageThresholdPct: number;
  checkAction: OrderCheckAction;
  lastAdjustmentSummary: AdjustmentSummary | null;
  previousFeedback: FeedbackOptionId | null;
}

interface PortionWiseContextValue {
  restaurant: Restaurant;
  menu: MenuItem[];
  cart: CartItem[];
  groupSize: number;
  hungerLevel: HungerLevel;
  wastageThresholdPct: number;
  searchQuery: string;
  selectedCategory: CuisineFilterCategory;
  checkAction: OrderCheckAction;
  lastAdjustmentSummary: AdjustmentSummary | null;
  previousFeedback: FeedbackOptionId | null;
  toast: ToastMessage | null;
  isHydrated: boolean;
  totalItemsCount: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  analysis: PortionAnalysisResult;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: CuisineFilterCategory) => void;
  setGroupSize: (size: number) => void;
  setHungerLevel: (level: HungerLevel) => void;
  setWastageThresholdPct: (pct: number) => void;
  addToCart: (itemId: string, variantId: string) => void;
  updateQuantity: (itemId: string, variantId: string, quantity: number) => void;
  changeVariant: (
    itemId: string,
    fromVariantId: string,
    toVariantId: string
  ) => void;
  removeFromCart: (itemId: string, variantId: string) => void;
  clearCart: () => void;
  loadDemoCart: () => void;
  applyOptimizationPlan: (selectedSuggestions: OptimizationSuggestion[]) => void;
  keepCurrentOrder: () => void;
  skipPortionCheck: () => void;
  submitFeedback: (option: FeedbackOptionId) => void;
  restartDemo: () => void;
  dismissToast: () => void;
}

const PortionWiseContext = createContext<PortionWiseContextValue | null>(null);

export function PortionWiseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const restaurant = useMemo(() => demoRestaurantAdapter.getRestaurant(), []);
  const menu = useMemo(() => demoRestaurantAdapter.getMenuItems(), []);

  const [cart, setCart] = useState<CartItem[]>(DEMO_PRESET_CART);
  const [groupSize, setGroupSizeState] = useState<number>(
    DEMO_PRESET_GROUP_SIZE
  );
  const [hungerLevel, setHungerLevelState] = useState<HungerLevel>(
    DEMO_PRESET_HUNGER_LEVEL
  );
  const [wastageThresholdPct, setWastageThresholdPctState] = useState<number>(
    DEFAULT_WASTAGE_THRESHOLD_PCT
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] =
    useState<CuisineFilterCategory>("All");
  const [checkAction, setCheckAction] = useState<OrderCheckAction>("pending");
  const [lastAdjustmentSummary, setLastAdjustmentSummary] =
    useState<AdjustmentSummary | null>(null);
  const [previousFeedback, setPreviousFeedback] =
    useState<FeedbackOptionId | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  const showToast = useCallback(
    (text: string, tone: "success" | "info" = "success") => {
      setToast({ id: Date.now(), text, tone });
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Hydrate from localStorage on mount asynchronously
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.cart)) {
            setCart(parsed.cart);
          }
          if (
            typeof parsed.groupSize === "number" &&
            parsed.groupSize >= 1 &&
            parsed.groupSize <= 8
          ) {
            setGroupSizeState(parsed.groupSize);
          }
          if (
            typeof parsed.hungerLevel === "number" &&
            parsed.hungerLevel >= 1 &&
            parsed.hungerLevel <= 5
          ) {
            setHungerLevelState(parsed.hungerLevel as HungerLevel);
          }
          if (
            typeof parsed.wastageThresholdPct === "number" &&
            parsed.wastageThresholdPct >= 10 &&
            parsed.wastageThresholdPct <= 40
          ) {
            setWastageThresholdPctState(parsed.wastageThresholdPct);
          }
          if (parsed.checkAction) {
            setCheckAction(parsed.checkAction);
          }
          if (parsed.lastAdjustmentSummary !== undefined) {
            setLastAdjustmentSummary(parsed.lastAdjustmentSummary);
          }
          if (parsed.previousFeedback !== undefined) {
            setPreviousFeedback(parsed.previousFeedback);
          }
        }
      } catch {
        // Fall back safely to default demo state
      } finally {
        setIsHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const stateToSave: PersistedState = {
        cart,
        groupSize,
        hungerLevel,
        wastageThresholdPct,
        checkAction,
        lastAdjustmentSummary,
        previousFeedback,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    cart,
    groupSize,
    hungerLevel,
    wastageThresholdPct,
    checkAction,
    lastAdjustmentSummary,
    previousFeedback,
    isHydrated,
  ]);

  const setGroupSize = useCallback((size: number) => {
    const clamped = Math.min(8, Math.max(1, size));
    setGroupSizeState(clamped);
    setCheckAction("pending");
    setLastAdjustmentSummary(null);
  }, []);

  const setHungerLevel = useCallback((level: HungerLevel) => {
    setHungerLevelState(level);
    setCheckAction("pending");
    setLastAdjustmentSummary(null);
  }, []);

  const setWastageThresholdPct = useCallback((pct: number) => {
    const clamped = Math.min(40, Math.max(10, pct));
    setWastageThresholdPctState(clamped);
    setCheckAction("pending");
  }, []);

  const addToCart = useCallback(
    (itemId: string, variantId: string) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (c) => c.itemId === itemId && c.variantId === variantId
        );
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + 1,
          };
          return next;
        }
        return [...prev, { itemId, variantId, quantity: 1 }];
      });
      setCheckAction("pending");
      setLastAdjustmentSummary(null);
      const item = menu.find((m) => m.id === itemId);
      if (item) {
        showToast(`Added ${item.name} to your cart`, "success");
      }
    },
    [menu, showToast]
  );

  const updateQuantity = useCallback(
    (itemId: string, variantId: string, quantity: number) => {
      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (c) => !(c.itemId === itemId && c.variantId === variantId)
          );
        }
        return prev.map((c) =>
          c.itemId === itemId && c.variantId === variantId
            ? { ...c, quantity }
            : c
        );
      });
      setCheckAction("pending");
      setLastAdjustmentSummary(null);
    },
    []
  );

  const changeVariant = useCallback(
    (itemId: string, fromVariantId: string, toVariantId: string) => {
      if (fromVariantId === toVariantId) return;
      setCart((prev) => {
        const source = prev.find(
          (c) => c.itemId === itemId && c.variantId === fromVariantId
        );
        if (!source) return prev;
        const targetExists = prev.find(
          (c) => c.itemId === itemId && c.variantId === toVariantId
        );
        if (targetExists) {
          return prev
            .filter(
              (c) => !(c.itemId === itemId && c.variantId === fromVariantId)
            )
            .map((c) =>
              c.itemId === itemId && c.variantId === toVariantId
                ? { ...c, quantity: c.quantity + source.quantity }
                : c
            );
        }
        return prev.map((c) =>
          c.itemId === itemId && c.variantId === fromVariantId
            ? { ...c, variantId: toVariantId }
            : c
        );
      });
      setCheckAction("pending");
      setLastAdjustmentSummary(null);
    },
    []
  );

  const removeFromCart = useCallback(
    (itemId: string, variantId: string) => {
      setCart((prev) =>
        prev.filter((c) => !(c.itemId === itemId && c.variantId === variantId))
      );
      setCheckAction("pending");
      setLastAdjustmentSummary(null);
      showToast("Item removed from cart", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setCheckAction("pending");
    setLastAdjustmentSummary(null);
  }, []);

  const loadDemoCart = useCallback(() => {
    setCart(DEMO_PRESET_CART);
    setGroupSizeState(DEMO_PRESET_GROUP_SIZE);
    setHungerLevelState(DEMO_PRESET_HUNGER_LEVEL);
    setWastageThresholdPctState(DEFAULT_WASTAGE_THRESHOLD_PCT);
    setCheckAction("pending");
    setLastAdjustmentSummary(null);
    showToast("Loaded 3-person demo order for Campus Kitchen", "success");
  }, [showToast]);

  const analysis = useMemo(
    () =>
      analyzePortions(
        cart,
        groupSize,
        menu,
        previousFeedback,
        hungerLevel,
        wastageThresholdPct
      ),
    [
      cart,
      groupSize,
      menu,
      previousFeedback,
      hungerLevel,
      wastageThresholdPct,
    ]
  );

  const applyOptimizationPlan = useCallback(
    (selectedSuggestions: OptimizationSuggestion[]) => {
      if (selectedSuggestions.length === 0) return;

      const beforeWastagePct = analysis.estimatedWastagePct;
      const afterWastagePct = computeProjectedWastage(
        analysis.totalFoodLoad,
        analysis.effectiveGroupCapacity,
        selectedSuggestions
      );
      const savedAmount = selectedSuggestions.reduce(
        (sum, s) => sum + s.priceDifference,
        0
      );

      setCart((prev) => {
        let next = [...prev];

        for (const s of selectedSuggestions) {
          if (s.actionType === "deorder_item" || s.suggestedQuantity <= 0) {
            next = next.filter(
              (c) =>
                !(
                  c.itemId === s.itemId &&
                  c.variantId === s.currentVariant.id
                )
            );
          } else if (
            s.actionType === "downsize_variant" &&
            s.suggestedVariant
          ) {
            const targetId = s.suggestedVariant.id;
            const targetExisting = next.find(
              (c) => c.itemId === s.itemId && c.variantId === targetId
            );
            if (targetExisting && targetId !== s.currentVariant.id) {
              next = next
                .filter(
                  (c) =>
                    !(
                      c.itemId === s.itemId &&
                      c.variantId === s.currentVariant.id
                    )
                )
                .map((c) =>
                  c.itemId === s.itemId && c.variantId === targetId
                    ? { ...c, quantity: c.quantity + s.suggestedQuantity }
                    : c
                );
            } else {
              next = next.map((c) =>
                c.itemId === s.itemId && c.variantId === s.currentVariant.id
                  ? {
                      ...c,
                      variantId: targetId,
                      quantity: s.suggestedQuantity,
                    }
                  : c
              );
            }
          } else if (s.actionType === "reduce_quantity") {
            next = next.map((c) =>
              c.itemId === s.itemId && c.variantId === s.currentVariant.id
                ? { ...c, quantity: s.suggestedQuantity }
                : c
            );
          }
        }

        return next;
      });

      setCheckAction("adjusted");
      setLastAdjustmentSummary({
        appliedLabels: selectedSuggestions.map((s) => s.summaryLabel),
        savedAmount,
        beforeWastagePct,
        afterWastagePct,
      });

      showToast(
        `Order optimized (${beforeWastagePct}% → ${afterWastagePct}% est. wastage) · Saved ₹${savedAmount}`,
        "success"
      );
    },
    [analysis, showToast]
  );

  const keepCurrentOrder = useCallback(() => {
    setCheckAction("kept");
    setLastAdjustmentSummary(null);
    showToast("Kept your original order just as you selected it", "info");
  }, [showToast]);

  const skipPortionCheck = useCallback(() => {
    setCheckAction("skipped");
  }, []);

  const submitFeedback = useCallback(
    (option: FeedbackOptionId) => {
      setPreviousFeedback(option);
      showToast("Feedback saved for this demo session", "success");
    },
    [showToast]
  );

  const restartDemo = useCallback(() => {
    setCart(DEMO_PRESET_CART);
    setGroupSizeState(DEMO_PRESET_GROUP_SIZE);
    setHungerLevelState(DEMO_PRESET_HUNGER_LEVEL);
    setWastageThresholdPctState(DEFAULT_WASTAGE_THRESHOLD_PCT);
    setSearchQuery("");
    setSelectedCategory("All");
    setCheckAction("pending");
    setLastAdjustmentSummary(null);
    setPreviousFeedback(null);
    showToast("Demo reset to starting state", "info");
  }, [showToast]);

  const totalItemsCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(() => {
    return cart.reduce((sum, entry) => {
      const item = menu.find((m) => m.id === entry.itemId);
      const variant = item?.variants.find((v) => v.id === entry.variantId);
      if (!variant) return sum;
      return sum + variant.price * entry.quantity;
    }, 0);
  }, [cart, menu]);

  const deliveryFee = cart.length > 0 ? DEMO_DELIVERY_FEE : 0;
  const totalAmount = subtotal + deliveryFee;

  const value: PortionWiseContextValue = {
    restaurant,
    menu,
    cart,
    groupSize,
    hungerLevel,
    wastageThresholdPct,
    searchQuery,
    selectedCategory,
    checkAction,
    lastAdjustmentSummary,
    previousFeedback,
    toast,
    isHydrated,
    totalItemsCount,
    subtotal,
    deliveryFee,
    totalAmount,
    analysis,
    setSearchQuery,
    setSelectedCategory,
    setGroupSize,
    setHungerLevel,
    setWastageThresholdPct,
    addToCart,
    updateQuantity,
    changeVariant,
    removeFromCart,
    clearCart,
    loadDemoCart,
    applyOptimizationPlan,
    keepCurrentOrder,
    skipPortionCheck,
    submitFeedback,
    restartDemo,
    dismissToast,
  };

  return (
    <PortionWiseContext.Provider value={value}>
      {children}
    </PortionWiseContext.Provider>
  );
}

export function usePortionWise() {
  const ctx = useContext(PortionWiseContext);
  if (!ctx) {
    throw new Error("usePortionWise must be used within a PortionWiseProvider");
  }
  return ctx;
}
