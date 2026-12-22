import { DEMO_MENU_ITEMS, DEMO_RESTAURANT } from "./data";
import { MenuItem, Restaurant } from "./types";

/**
 * Clean data-layer abstraction so official Swiggy MCP / restaurant catalog
 * providers can be plugged in later without rewriting UI or portion logic.
 * Currently backed exclusively by transparent local demonstration data.
 */
export interface RestaurantDataAdapter {
  readonly sourceId: "demo-local" | "swiggy-mcp";
  readonly sourceLabel: string;
  getRestaurant(): Restaurant;
  getMenuItems(): MenuItem[];
}

export const demoRestaurantAdapter: RestaurantDataAdapter = {
  sourceId: "demo-local",
  sourceLabel: "Sample restaurant data (Demonstration)",
  getRestaurant: () => DEMO_RESTAURANT,
  getMenuItems: () => DEMO_MENU_ITEMS,
};
