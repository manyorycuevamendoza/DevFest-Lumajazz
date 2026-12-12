export interface ApplianceItem {
  id: string;
  label: string;
  emoji: string;
}

export const APPLIANCES: ApplianceItem[] = [
  { id: "cocina", label: "Cocina", emoji: "🍳" },
  { id: "refri", label: "Refri", emoji: "❄️" },
  { id: "microondas", label: "Microondas", emoji: "📦" },
  { id: "air_fryer", label: "Air Fryer", emoji: "💨" },
  { id: "arrocera", label: "Arrocera", emoji: "🍚" },
  { id: "olla_presion", label: "Olla a presión", emoji: "🫕" },
  { id: "licuadora", label: "Licuadora", emoji: "🥤" },
  { id: "sarten", label: "Sartén", emoji: "🥘" },
  { id: "horno", label: "Horno", emoji: "🔥" },
];

export const AGE_GROUPS = [
  { id: "6-12m", label: "6–12 meses", defaultMonths: 9, targetMg: 2.0 },
  { id: "12-24m", label: "12–24 meses", defaultMonths: 18, targetMg: 1.5 },
  { id: "24-35m", label: "24–35 meses", defaultMonths: 28, targetMg: 1.5 },
] as const;

export const MEAL_TYPES = [
  { id: "desayuno", label: "Desayuno" },
  { id: "almuerzo", label: "Almuerzo" },
  { id: "cena", label: "Cena" },
  { id: "snack", label: "Snack" },
] as const;

export const FOOD_CATEGORY_EMOJI: Record<string, string> = {
  carne: "🥩",
  menestra: "🫘",
  vegetal: "🥬",
  fruta: "🍊",
  cereal: "🍚",
  lacteo: "🥛",
  bebida: "🍵",
  otro: "🍽️",
};

export interface QuickFoodOption {
  food_id: string;
  name: string;
  quantity: number;
  unit: "g" | "ml";
  category: string;
  emoji: string;
}

export const QUICK_PERUVIAN_FOODS: QuickFoodOption[] = [
  { food_id: "sangrecita", name: "Sangre de pollo cocida", quantity: 50, unit: "g", category: "carne", emoji: "🩸" },
  { food_id: "higado_pollo", name: "Hígado de pollo", quantity: 100, unit: "g", category: "carne", emoji: "🥩" },
  { food_id: "bofe", name: "Bofe de res", quantity: 80, unit: "g", category: "carne", emoji: "🥩" },
  { food_id: "lentejas", name: "Lentejas", quantity: 150, unit: "g", category: "menestra", emoji: "🫘" },
  { food_id: "arroz_blanco", name: "Arroz blanco", quantity: 150, unit: "g", category: "cereal", emoji: "🍚" },
  { food_id: "camu_camu", name: "Camu camu", quantity: 40, unit: "g", category: "fruta", emoji: "🍒" },
  { food_id: "jugo_naranja", name: "Naranja, jugo", quantity: 200, unit: "ml", category: "fruta", emoji: "🍊" },
  { food_id: "limon", name: "Limón, jugo", quantity: 100, unit: "ml", category: "fruta", emoji: "🍋" },
  { food_id: "tomate", name: "Tomate picado", quantity: 50, unit: "g", category: "vegetal", emoji: "🍅" },
  { food_id: "yogurt", name: "Yogurt natural", quantity: 200, unit: "ml", category: "lacteo", emoji: "🥛" },
  { food_id: "leche", name: "Leche entera", quantity: 200, unit: "ml", category: "lacteo", emoji: "🥛" },
  { food_id: "queso", name: "Queso fresco", quantity: 40, unit: "g", category: "lacteo", emoji: "🧀" },
  { food_id: "te", name: "Té negro / infusión", quantity: 150, unit: "ml", category: "bebida", emoji: "🍵" },
];
