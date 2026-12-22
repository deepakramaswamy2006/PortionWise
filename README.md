# PortionWise — Team ANDROMEDA

**Right portions. Less waste. Better ordering.**

> **Live Demo:** [https://portion-wise-iota.vercel.app/](https://portion-wise-iota.vercel.app/)

PortionWise is a customer-facing food-delivery web application prototype built for the **Swiggy Food for Thought 2.0** hackathon by **Team ANDROMEDA**. It helps diners choose realistic meal quantities before checkout by comparing their group size, hunger level, dish categories, and restaurant-provided serving capacities—while always keeping the customer in complete control.

> *Note: This is an independent hackathon prototype using sample demonstration data and a local rule-based estimation engine (not an official Swiggy integration).*

---

## Core Product Principles

- **Customer Always Decides:** PortionWise only suggests adjustments or de-order options; it never automatically removes food, forces reductions, or cancels items.
- **No Shaming:** Extra food ordered intentionally—such as saving leftovers for a later meal—is respected and never classified as food waste.
- **Transparent Estimates:** Every recommendation explains how group size, hunger level, dish mix, and restaurant serving ranges were compared.

---

## Customer Journey (6 Screens)

1. **Home / Food Discovery (`/`)**
   - Browse food categories (`Biryani`, `Starters`, `North Indian`, `South Indian`, `Desserts`, `Beverages`), search dishes, explore the sample **Campus Kitchen** restaurant, or launch the preconfigured 3-person demo via **Try PortionWise Demo**.
2. **Menu & Dining Preferences (`/menu`)**
   - **Step 1:** Enter dining preferences first—**Number of people (`1–8`)** and **How hungry are you? (`1–5`)**.
   - **Step 2:** Add dishes with clear portion/pack sizes (e.g., *Chicken Dum Biryani* in `1 kg`, `750 g`, or `500 g`) and proceed to the Order Page.
3. **Order Page (`/cart`)**
   - Review selected items, adjust quantities, check the bill summary (including a clearly labelled demo delivery fee), and click **Check My Portions** (or **Skip and continue**).
4. **PortionWise Check & Optimize Module (`/analysis`)**
   - **Wastage Gauge & Meal Load Visualization:** Displays the current estimated food wastage percentage against the prototype threshold (default **20%**, adjustable `10%–40%`) alongside a stacked food-type load bar vs. group capacity.
   - **Optimize Suggestions:** When estimated wastage exceeds the threshold, PortionWise suggests portion swaps, quantity trims, or optional de-order items. Users can toggle individual suggestions, click **Optimize Order**, **Keep My Current Order**, or manually **De-order** / adjust items and watch the wastage percentage recalculate live.
5. **Simulated Order Confirmation (`/confirmation`)**
   - Displays the confirmed demo order summary, group size, hunger level, and any wastage reduction achieved.
6. **Optional Leftover Feedback (`/feedback`)**
   - Collects post-meal feedback (`Everything finished`, `A little food remained`, `Some food was saved for later`, `Unwanted leftovers remained`). Explicitly treats saved-for-later food as intentional storage rather than waste, and feeds unwanted-leftover signals into future demo checks.

---

## How the Portion & Wastage Engine Works

Located in `src/lib/portionwise.ts`, the local decision engine evaluates:

| Metric | Details |
| :--- | :--- |
| **Group Size** | `1–8` diners |
| **Hunger Level (`1–5`)** | Appetite multiplier from `0.75×` (Very Light) to `1.35×` (Starving) |
| **Food Capacity** | Restaurant-provided serving ranges per item/pack variant |
| **Food Type Weights** | Main Course (`1.0`), Starters (`0.35`), Desserts (`0.30`), Sides (`0.15`), Beverages (`0.0`) |
| **Wastage Threshold** | Default `20%` prototype threshold (configurable on `/analysis`) |
| **Previous Feedback** | Optional `-8%` capacity adjustment when unwanted leftovers were reported |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide React icons
- **State Management:** React Context (`src/context/PortionWiseContext.tsx`) with `localStorage` persistence
- **Data Layer:** Structured behind `RestaurantDataAdapter` (`src/lib/mcp-adapter.ts`) so external catalog/MCP sources can be connected cleanly in the future

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx              # Home / Food Discovery
│   ├── menu/page.tsx         # Preferences-first Menu Ordering
│   ├── cart/page.tsx         # Order Page & Bill Summary
│   ├── analysis/page.tsx     # Wastage Gauge, Visualizations & Optimize Module
│   ├── confirmation/page.tsx # Simulated Order Confirmation
│   └── feedback/page.tsx     # Optional Leftover Feedback
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── DiningContextControls.tsx
│   ├── MenuItemCard.tsx
│   ├── PortionVisualizations.tsx
│   └── JourneySteps.tsx
├── context/
│   └── PortionWiseContext.tsx
└── lib/
    ├── data.ts               # Sample restaurant & menu data
    ├── mcp-adapter.ts        # Data adapter interface
    ├── portionwise.ts        # Wastage estimation & optimization engine
    └── types.ts
```

---

## Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
# Production build check
npm run build
```

---

**PortionWise · Proposed by Team ANDROMEDA**  
Live Prototype: [https://portion-wise-iota.vercel.app/](https://portion-wise-iota.vercel.app/)
