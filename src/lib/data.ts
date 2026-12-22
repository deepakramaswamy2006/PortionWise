import {
  CartItem,
  CuisineFilterCategory,
  HungerLevel,
  MenuItem,
  Restaurant,
} from "./types";

export const DEMO_DELIVERY_LOCATION = "College Hostel, Pollachi";
export const DEMO_DELIVERY_FEE = 29;
export const DEFAULT_WASTAGE_THRESHOLD_PCT = 20;

export const HUNGER_LEVELS: {
  level: HungerLevel;
  label: string;
  shortLabel: string;
  multiplier: number;
  description: string;
}[] = [
  {
    level: 1,
    label: "Very Light",
    shortLabel: "Light",
    multiplier: 0.75,
    description: "Snacking or small appetite",
  },
  {
    level: 2,
    label: "Mild",
    shortLabel: "Mild",
    multiplier: 0.88,
    description: "Slightly hungry",
  },
  {
    level: 3,
    label: "Normal",
    shortLabel: "Normal",
    multiplier: 1.0,
    description: "Standard meal appetite",
  },
  {
    level: 4,
    label: "Very Hungry",
    shortLabel: "Hungry",
    multiplier: 1.18,
    description: "Hearty appetite",
  },
  {
    level: 5,
    label: "Starving",
    shortLabel: "Feast",
    multiplier: 1.35,
    description: "Skipped a meal / feast mode",
  },
];

export const FOOD_CATEGORIES: CuisineFilterCategory[] = [
  "Biryani",
  "Starters",
  "North Indian",
  "South Indian",
  "Desserts",
  "Beverages",
];

export const DEMO_RESTAURANT: Restaurant = {
  id: "campus-kitchen",
  name: "Campus Kitchen",
  rating: 4.4,
  ratingCount: "1.2k+ demo ratings",
  deliveryTime: "25–30 minutes",
  cuisines: ["Biryani", "Indian", "Starters", "Desserts"],
  location: "Pollachi Campus Road",
  heroImage: "/images/campus-kitchen-hero.jpg",
  isDemoData: true,
};

export const DEMO_MENU_ITEMS: MenuItem[] = [
  {
    id: "chicken-dum-biryani",
    restaurantId: "campus-kitchen",
    name: "Chicken Dum Biryani",
    description:
      "Slow-cooked Hyderabadi-style fragrant basmati rice layered with spiced tender chicken, caramelized onions, and fresh mint.",
    category: "main",
    cuisineTag: "Biryani",
    isVeg: false,
    bestseller: true,
    image: "/images/chicken-biryani.jpg",
    fallbackEmoji: "🍛",
    variants: [
      {
        id: "biryani-1kg",
        label: "1 kg family pack",
        shortLabel: "1 kg",
        price: 549,
        servingRange: {
          min: 4,
          max: 5,
          label: "approx. 4–5 people",
        },
      },
      {
        id: "biryani-750g",
        label: "750 g sharing pack",
        shortLabel: "750 g",
        price: 429,
        servingRange: {
          min: 3,
          max: 4,
          label: "approx. 3–4 people",
        },
      },
      {
        id: "biryani-500g",
        label: "500 g pack",
        shortLabel: "500 g",
        price: 299,
        servingRange: {
          min: 1,
          max: 2,
          label: "approx. 1–2 people",
        },
      },
    ],
  },
  {
    id: "chicken-65",
    restaurantId: "campus-kitchen",
    name: "Chicken 65",
    description:
      "Crispy South Indian spiced chicken bites tossed with fragrant curry leaves, green chillies, and a hint of lime.",
    category: "starter",
    cuisineTag: "Starters",
    isVeg: false,
    bestseller: true,
    image: "/images/chicken-65.jpg",
    fallbackEmoji: "🍗",
    variants: [
      {
        id: "chicken-65-regular",
        label: "Standard portion",
        shortLabel: "Regular",
        price: 229,
        servingRange: {
          min: 2,
          max: 2,
          label: "2 people",
        },
      },
    ],
  },
  {
    id: "paneer-65",
    restaurantId: "campus-kitchen",
    name: "Paneer 65",
    description:
      "Golden-fried cottage cheese cubes coated in tangy spice masala with crispy curry leaves and crunchy onions.",
    category: "starter",
    cuisineTag: "Starters",
    isVeg: true,
    image: "/images/paneer-65.jpg",
    fallbackEmoji: "🧀",
    variants: [
      {
        id: "paneer-65-regular",
        label: "Standard portion",
        shortLabel: "Regular",
        price: 199,
        servingRange: {
          min: 2,
          max: 2,
          label: "2 people",
        },
      },
    ],
  },
  {
    id: "raita",
    restaurantId: "campus-kitchen",
    name: "Raita",
    description:
      "Chilled fresh yogurt blended with finely diced cucumber, crisp onions, roasted cumin, and coriander leaves.",
    category: "side",
    cuisineTag: "South Indian",
    isVeg: true,
    image: "/images/raita.jpg",
    fallbackEmoji: "🥣",
    variants: [
      {
        id: "raita-regular",
        label: "Standard bowl",
        shortLabel: "Bowl",
        price: 49,
        servingRange: {
          min: 2,
          max: 2,
          label: "2 people",
        },
      },
    ],
  },
  {
    id: "gulab-jamun",
    restaurantId: "campus-kitchen",
    name: "Warm Gulab Jamun",
    description:
      "Soft golden khoya dumplings soaked in cardamom-saffron sugar syrup—a classic sweet finish for sharing.",
    category: "dessert",
    cuisineTag: "Desserts",
    isVeg: true,
    image: "/images/campus-kitchen-hero.jpg",
    fallbackEmoji: "🍮",
    variants: [
      {
        id: "gulab-jamun-4",
        label: "4 pieces sharing box",
        shortLabel: "4 pcs",
        price: 119,
        servingRange: {
          min: 2,
          max: 3,
          label: "approx. 2–3 people",
        },
      },
      {
        id: "gulab-jamun-2",
        label: "2 pieces pack",
        shortLabel: "2 pcs",
        price: 69,
        servingRange: {
          min: 1,
          max: 2,
          label: "approx. 1–2 people",
        },
      },
    ],
  },
  {
    id: "paneer-butter-masala-combo",
    restaurantId: "campus-kitchen",
    name: "Paneer Butter Masala & Naan",
    description:
      "Creamy tomato-cashew paneer gravy paired with soft tandoori butter naans for effortless group sharing.",
    category: "main",
    cuisineTag: "North Indian",
    isVeg: true,
    image: "/images/campus-kitchen-hero.jpg",
    fallbackEmoji: "🫓",
    variants: [
      {
        id: "pbm-sharing",
        label: "Sharing combo (4 naans)",
        shortLabel: "Sharing",
        price: 389,
        servingRange: {
          min: 3,
          max: 4,
          label: "approx. 3–4 people",
        },
      },
      {
        id: "pbm-single",
        label: "Single combo (2 naans)",
        shortLabel: "Single",
        price: 249,
        servingRange: {
          min: 1,
          max: 2,
          label: "approx. 1–2 people",
        },
      },
    ],
  },
  {
    id: "malabar-parotta-kurma",
    restaurantId: "campus-kitchen",
    name: "Malabar Parotta & Veg Kurma",
    description:
      "Flaky layered South Indian parottas served hot with aromatic coconut-spiced vegetable kurma.",
    category: "main",
    cuisineTag: "South Indian",
    isVeg: true,
    image: "/images/campus-kitchen-hero.jpg",
    fallbackEmoji: "🥘",
    variants: [
      {
        id: "parotta-4",
        label: "4 Parottas + Kurma",
        shortLabel: "4 pcs",
        price: 219,
        servingRange: {
          min: 2,
          max: 3,
          label: "approx. 2–3 people",
        },
      },
      {
        id: "parotta-2",
        label: "2 Parottas + Kurma",
        shortLabel: "2 pcs",
        price: 139,
        servingRange: {
          min: 1,
          max: 1,
          label: "approx. 1 person",
        },
      },
    ],
  },
  {
    id: "mint-lime-cooler",
    restaurantId: "campus-kitchen",
    name: "Fresh Mint Lime Cooler",
    description:
      "Chilled sparkling lime cooler muddled with garden mint leaves—a refreshing accompaniment to spiced dishes.",
    category: "beverage",
    cuisineTag: "Beverages",
    isVeg: true,
    image: "/images/raita.jpg",
    fallbackEmoji: "🥤",
    variants: [
      {
        id: "mint-lime-350",
        label: "350 ml bottle",
        shortLabel: "350 ml",
        price: 69,
        servingRange: null,
      },
    ],
  },
];

export const DEMO_PRESET_GROUP_SIZE = 3;
export const DEMO_PRESET_HUNGER_LEVEL: HungerLevel = 3;

export const DEMO_PRESET_CART: CartItem[] = [
  {
    itemId: "chicken-dum-biryani",
    variantId: "biryani-1kg",
    quantity: 1,
  },
  {
    itemId: "chicken-65",
    variantId: "chicken-65-regular",
    quantity: 1,
  },
  {
    itemId: "paneer-65",
    variantId: "paneer-65-regular",
    quantity: 1,
  },
];
