import { Fish, Wheat, Egg, Milk, Nut } from "lucide-react";

export const ALLERGENS_LIST = [
  {
    id: "fish",
    name: { en: "Fish", mk: "Риба" },
    Icon: Fish,
    badgeColor: "#bae6fd", // Light Blue
    textColor: "#0c4a6e", // Dark Blue
  },
  {
    id: "gluten",
    name: { en: "Gluten", mk: "Глутен" },
    Icon: Wheat,
    badgeColor: "#fde68a", // Brownish-Yellow
    textColor: "#78350f", // Dark Brown
  },
  {
    id: "nuts",
    name: { en: "Nuts", mk: "Јаткасти плодови" },
    Icon: Nut,
    badgeColor: "#bbf7d0", // Light Green
    textColor: "#14532d", // Dark Green
  },
  {
    id: "milk",
    name: { en: "Milk", mk: "Млеко" },
    Icon: Milk,
    badgeColor: "#f3f4f6", // Light Gray (for White)
    textColor: "#1f2937", // Dark Gray
  },
  {
    id: "eggs",
    name: { en: "Eggs", mk: "Јајца" },
    Icon: Egg,
    badgeColor: "#fef08a", // Light Yellow
    textColor: "#713f12", // Dark Yellow/Brown
  },
] as const;

// The rest of this file (the MAP export) stays exactly the same.
type AllergenConfig = (typeof ALLERGENS_LIST)[number];
export const ALLERGENS_MAP: Record<string, AllergenConfig> =
  ALLERGENS_LIST.reduce((acc, allergen) => {
    acc[allergen.id] = allergen;
    return acc;
  }, {} as Record<string, AllergenConfig>);
