export type DishCategory =
  | "main"
  | "starter"
  | "side"
  | "dessert"
  | "beverage";

export type CuisineFilterCategory =
  | "All"
  | "Biryani"
  | "Starters"
  | "North Indian"
  | "South Indian"
  | "Desserts"
  | "Beverages";

export type HungerLevel = 1 | 2 | 3 | 4 | 5;

export interface ServingRange {
  min: number;
  max: number;
  label: string;
}

export interface PortionVariant {
  id: string;
  label: string;
  shortLabel: string;
  price: number;
  servingRange: ServingRange | null;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: DishCategory;
  cuisineTag: Exclude<CuisineFilterCategory, "All">;
  isVeg: boolean;
  bestseller?: boolean;
  image: string;
  fallbackEmoji: string;
  variants: PortionVariant[];
}

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  ratingCount: string;
  deliveryTime: string;
  cuisines: string[];
  location: string;
  heroImage: string;
  isDemoData: true;
}

export interface CartItem {
  itemId: string;
  variantId: string;
  quantity: number;
}

export type FeedbackOptionId =
  | "finished"
  | "little_left"
  | "saved_for_later"
  | "unwanted_leftovers";

export type PortionAnalysisStatus =
  | "possible_excess"
  | "looks_good"
  | "insufficient_info";

export type OptimizationActionType = "downsize_variant" | "reduce_quantity" | "deorder_item";

export interface OptimizationSuggestion {
  id: string;
  actionType: OptimizationActionType;
  itemId: string;
  itemName: string;
  itemCategory: DishCategory;
  itemImage: string;
  currentVariant: PortionVariant;
  suggestedVariant: PortionVariant | null; // null when de-ordering completely (qty -> 0)
  currentQuantity: number;
  suggestedQuantity: number;
  loadReduction: number;
  priceDifference: number;
  summaryLabel: string;
  reason: string;
}

export interface CategoryLoadBreakdown {
  category: DishCategory;
  label: string;
  loadUnits: number;
  itemCount: number;
  color: string;
}

export interface PortionAnalysisResult {
  status: PortionAnalysisStatus;
  headline: string;
  explanation: string;
  groupSize: number;
  hungerLevel: HungerLevel;
  hungerLabel: string;
  hungerMultiplier: number;
  wastageThresholdPct: number;
  estimatedWastagePct: number;
  projectedWastagePct: number;
  isAboveThreshold: boolean;
  effectiveGroupCapacity: number;
  totalFoodLoad: number;
  excessLoad: number;
  categoryBreakdown: CategoryLoadBreakdown[];
  mainServingsMin: number;
  mainServingsMax: number;
  starterServingsMin: number;
  starterServingsMax: number;
  starterCount: number;
  sideCount: number;
  dessertCount: number;
  hasPreviousLeftoverSignal: boolean;
  suggestions: OptimizationSuggestion[];
  totalPotentialSaving: number;
  reasoningPoints: string[];
}

export type OrderCheckAction = "pending" | "adjusted" | "kept" | "skipped";
