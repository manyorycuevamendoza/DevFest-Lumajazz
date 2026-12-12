export interface DetectedFoodShape {
  food_id?: string;
  name: string;
  quantity_grams?: number | null;
  quantity_ml?: number | null;
  quantity?: number;
  unit?: string;
  confidence: number;
  category: string;
}

export interface MealAnalysisShape {
  iron_total_mg: number;
  iron_absorbable_mg: number;
  baseline_absorbable_mg: number;
  enhancer_gain_mg: number;
  absorption_rate: number;
  daily_target_mg: number;
  daily_coverage_pct: number;
  estimated_cost_soles: number;
  enhancers: Array<{ type: string; source: string; effect: string }>;
  inhibitors: Array<{ type: string; source: string; effect: string }>;
  iron_sources: Array<{
    food: string;
    emoji?: string;
    quantity: number;
    unit: string;
    iron_mg: number;
    iron_absorbable_mg: number;
    type: string;
  }>;
  recommendations: string[];
  score: number;
}

export type FoodRole = "hemo" | "vegetal" | "vitamina_c" | "lacteo" | "otro";

export interface CatalogFoodMeta {
  food_id: string;
  name: string;
  aliases: string[];
  category: string;
  role: FoodRole;
  iron_mg_100g: number;
  iron_type: "hemo" | "no_hemo";
  base_absorption: number;
  vitamin_c_mg_100g: number;
  calcium_mg_100g: number;
  has_tannins?: boolean;
  defaultPortion: number;
  step: number;
  unit: "g" | "ml";
  price_soles_100g: number;
  imageUrl?: string;
  iconName: string;
}

const STITCH_PHOTO_HIGADO =
  "https://lh3.googleusercontent.com/aida/ALJJyrDCxK4Mhtb2222VlT_0LkFXFfpLD06vrY557dN8LgvmsRrbTwd73pEAfSCUgN6JC5ZBUqp-nO2TtKaQTo_Ma3_g1y49RaEigpsu2dE-iogfqA3p84cSQ-Vg5HTsh7hOFeo95aI38F69UJsXe72F_3hMU5dVS2Equ9Rv00dYMELTZBcxtwu2w2295AslWyIQeMLUjYcho0OleuFhc8abWGrP4ULTx0jzYHEKNDbkVr0f0gB9cDOeE-7bOYk6foE";
const STITCH_PHOTO_ARROZ =
  "https://lh3.googleusercontent.com/aida/ALJJyrA_ZEs02QKisDfSJXohZN0rtdlADVP2nTEYizLcwrK6wXfQFBHEEFgD18ii8QgW3E83xR2I3MdXhFpSis6COv4GvaeKshLXrbTKeAzF2nQGs1JtPWAaU-sf1bvWArTgM7c4N9nnddJwK66nLdRhfSdCVfZacOSfk1DZe9U2Du2eihbimVyyQ6qDc5-nqhXPOO5WifeafaIm0iXtdFHVQgBwyQhWJiprqAoam36g2fqLEy-fMEg0RCxG";
const STITCH_PHOTO_SANGRECITA =
  "https://lh3.googleusercontent.com/aida/ALJJyrB_8GNz_Ba0j6sWC3oMo7HC7xfPjoQyaRJBdw00F3rg3VOlV4T7NU0NZSOY5CvGHtdjQ7B7CXrc2hBWcAmot19IOOMOcGZ2-AoIRCyTdfu_vMkakTm9JfxSfwrdqRq3pJhsvywnBfa8wQv0cjN_ub8lKM8Hfwa8vJraPADBoZd7PG1kG5uqnfmsB1wKzHpXyeJzk5ITEwPn8K9c4EqOIehMEMTb0yt7YKQy1sCnwmPvPaxNpnZOVwNO6Z3j";
const STITCH_PHOTO_YOGURT =
  "https://lh3.googleusercontent.com/aida/ALJJyrBdsTPN2l2RhUjoe6KUrOuhd8yvOuscELR8wWgfnD0wX45SUMUzYZDAVyIA6D5cfamDnAyn1frBnvlU8MX76BcIcoEPGvIx4Tleg61U8dt4PuY79WyZ2K09HTcS-7UgPLDp-HQxRxh5I2jGML5qp_VmA9F1PeqTsJLBGSP3lvi0-LaxafviiPcNi4B8WpIiVpxglRMVBZQo7hGblGvEn6pO3imfEU82InDKEUZizD870wJdMd8D";

export const STITCH_FOOD_CATALOG: CatalogFoodMeta[] = [
  {
    food_id: "higado_pollo",
    name: "Hígado de pollo",
    aliases: ["higado", "hígado", "higadito"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 8.5,
    iron_type: "hemo",
    base_absorption: 0.3,
    vitamin_c_mg_100g: 18,
    calcium_mg_100g: 11,
    defaultPortion: 100,
    step: 25,
    unit: "g",
    price_soles_100g: 1.3,
    imageUrl: STITCH_PHOTO_HIGADO,
    iconName: "skillet",
  },
  {
    food_id: "sangrecita",
    name: "Sangre de pollo cocida",
    aliases: ["sangrecita", "sangre cocida", "sangre"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 29.5,
    iron_type: "hemo",
    base_absorption: 0.3,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 11,
    defaultPortion: 50,
    step: 25,
    unit: "g",
    price_soles_100g: 1.2,
    imageUrl: STITCH_PHOTO_SANGRECITA,
    iconName: "favorite",
  },
  {
    food_id: "bofe",
    name: "Bofe de res",
    aliases: ["bofe", "pulmon", "chanfainita"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 12.5,
    iron_type: "hemo",
    base_absorption: 0.25,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 10,
    defaultPortion: 80,
    step: 25,
    unit: "g",
    price_soles_100g: 1.4,
    imageUrl: STITCH_PHOTO_HIGADO,
    iconName: "restaurant",
  },
  {
    food_id: "bazo",
    name: "Bazo de res",
    aliases: ["bazo"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 44.9,
    iron_type: "hemo",
    base_absorption: 0.28,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 9,
    defaultPortion: 50,
    step: 25,
    unit: "g",
    price_soles_100g: 1.5,
    imageUrl: STITCH_PHOTO_SANGRECITA,
    iconName: "restaurant",
  },
  {
    food_id: "pescado_bonito",
    name: "Pescado bonito",
    aliases: ["pescado", "bonito", "jurel", "caballa"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 3.2,
    iron_type: "hemo",
    base_absorption: 0.22,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 28,
    defaultPortion: 80,
    step: 25,
    unit: "g",
    price_soles_100g: 1.6,
    iconName: "set_meal",
  },
  {
    food_id: "carne_res",
    name: "Carne de res, molida",
    aliases: ["carne", "res", "carne molida"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 2.7,
    iron_type: "hemo",
    base_absorption: 0.22,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 12,
    defaultPortion: 80,
    step: 25,
    unit: "g",
    price_soles_100g: 2.8,
    iconName: "restaurant",
  },
  {
    food_id: "pollo",
    name: "Pollo, carne",
    aliases: ["pollo", "pechuga"],
    category: "carne",
    role: "hemo",
    iron_mg_100g: 1.1,
    iron_type: "hemo",
    base_absorption: 0.2,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 11,
    defaultPortion: 80,
    step: 25,
    unit: "g",
    price_soles_100g: 1.8,
    iconName: "restaurant",
  },
  {
    food_id: "lentejas",
    name: "Lentejas",
    aliases: ["lenteja", "lentejas", "lentejitas"],
    category: "menestra",
    role: "vegetal",
    iron_mg_100g: 3.3,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 1.5,
    calcium_mg_100g: 19,
    defaultPortion: 150,
    step: 25,
    unit: "g",
    price_soles_100g: 0.9,
    iconName: "eco",
  },
  {
    food_id: "quinua",
    name: "Quinua cocida",
    aliases: ["quinua", "quinoa"],
    category: "cereal",
    role: "vegetal",
    iron_mg_100g: 4.6,
    iron_type: "no_hemo",
    base_absorption: 0.06,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 17,
    defaultPortion: 80,
    step: 25,
    unit: "g",
    price_soles_100g: 1.3,
    iconName: "grain",
  },
  {
    food_id: "kiwicha",
    name: "Kiwicha cocida",
    aliases: ["kiwicha", "amaranto"],
    category: "cereal",
    role: "vegetal",
    iron_mg_100g: 7.6,
    iron_type: "no_hemo",
    base_absorption: 0.06,
    vitamin_c_mg_100g: 4.2,
    calcium_mg_100g: 47,
    defaultPortion: 60,
    step: 25,
    unit: "g",
    price_soles_100g: 1.5,
    iconName: "grain",
  },
  {
    food_id: "frijoles",
    name: "Frijol canario",
    aliases: ["frijol", "frijoles", "frejoles"],
    category: "menestra",
    role: "vegetal",
    iron_mg_100g: 2.5,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 28,
    defaultPortion: 120,
    step: 25,
    unit: "g",
    price_soles_100g: 1.0,
    iconName: "eco",
  },
  {
    food_id: "espinaca_cocida",
    name: "Espinaca cocida",
    aliases: ["espinaca", "espinaca cocida"],
    category: "vegetal",
    role: "vegetal",
    iron_mg_100g: 2.7,
    iron_type: "no_hemo",
    base_absorption: 0.04,
    vitamin_c_mg_100g: 9.8,
    calcium_mg_100g: 95,
    defaultPortion: 60,
    step: 25,
    unit: "g",
    price_soles_100g: 0.8,
    iconName: "eco",
  },
  {
    food_id: "arroz_blanco",
    name: "Arroz blanco",
    aliases: ["arroz", "arroz blanco"],
    category: "cereal",
    role: "vegetal",
    iron_mg_100g: 0.14,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 10,
    defaultPortion: 150,
    step: 25,
    unit: "g",
    price_soles_100g: 0.45,
    imageUrl: STITCH_PHOTO_ARROZ,
    iconName: "rice_bowl",
  },
  {
    food_id: "papa",
    name: "Papa amarilla sancochada",
    aliases: ["papa", "papa amarilla"],
    category: "vegetal",
    role: "vegetal",
    iron_mg_100g: 0.5,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 13,
    calcium_mg_100g: 9,
    defaultPortion: 120,
    step: 25,
    unit: "g",
    price_soles_100g: 0.4,
    iconName: "nutrition",
  },
  {
    food_id: "camote",
    name: "Camote amarillo",
    aliases: ["camote", "camote amarillo"],
    category: "vegetal",
    role: "vegetal",
    iron_mg_100g: 0.7,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 20,
    calcium_mg_100g: 30,
    defaultPortion: 100,
    step: 25,
    unit: "g",
    price_soles_100g: 0.45,
    iconName: "nutrition",
  },
  {
    food_id: "jugo_naranja",
    name: "Jugo de naranja",
    aliases: ["naranja, jugo", "jugo de naranja", "naranja"],
    category: "fruta",
    role: "vitamina_c",
    iron_mg_100g: 0,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 50,
    calcium_mg_100g: 11,
    defaultPortion: 200,
    step: 50,
    unit: "ml",
    price_soles_100g: 0.6,
    imageUrl: STITCH_PHOTO_HIGADO,
    iconName: "local_drink",
  },
  {
    food_id: "limon",
    name: "Limonada / jugo de limón",
    aliases: ["limón, jugo", "limon", "limón", "limonada"],
    category: "fruta",
    role: "vitamina_c",
    iron_mg_100g: 0.1,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 44,
    calcium_mg_100g: 7,
    defaultPortion: 100,
    step: 50,
    unit: "ml",
    price_soles_100g: 0.5,
    iconName: "local_drink",
  },
  {
    food_id: "camu_camu",
    name: "Camu camu",
    aliases: ["camu camu", "refresco de camu camu"],
    category: "fruta",
    role: "vitamina_c",
    iron_mg_100g: 0.5,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 2780,
    calcium_mg_100g: 15,
    defaultPortion: 40,
    step: 25,
    unit: "g",
    price_soles_100g: 1.2,
    iconName: "nutrition",
  },
  {
    food_id: "tomate",
    name: "Tomate picado",
    aliases: ["tomate"],
    category: "vegetal",
    role: "vitamina_c",
    iron_mg_100g: 0.3,
    iron_type: "no_hemo",
    base_absorption: 0.05,
    vitamin_c_mg_100g: 23,
    calcium_mg_100g: 10,
    defaultPortion: 50,
    step: 25,
    unit: "g",
    price_soles_100g: 0.45,
    iconName: "nutrition",
  },
  {
    food_id: "yogurt",
    name: "Yogurt natural",
    aliases: ["yogurt", "yogur"],
    category: "lacteo",
    role: "lacteo",
    iron_mg_100g: 0,
    iron_type: "no_hemo",
    base_absorption: 0,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 120,
    defaultPortion: 200,
    step: 50,
    unit: "ml",
    price_soles_100g: 0.85,
    imageUrl: STITCH_PHOTO_YOGURT,
    iconName: "local_cafe",
  },
  {
    food_id: "leche",
    name: "Leche entera",
    aliases: ["leche", "leche evaporada"],
    category: "lacteo",
    role: "lacteo",
    iron_mg_100g: 0,
    iron_type: "no_hemo",
    base_absorption: 0,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 120,
    defaultPortion: 200,
    step: 50,
    unit: "ml",
    price_soles_100g: 0.65,
    imageUrl: STITCH_PHOTO_YOGURT,
    iconName: "local_cafe",
  },
  {
    food_id: "queso",
    name: "Queso fresco",
    aliases: ["queso", "quesillo"],
    category: "lacteo",
    role: "lacteo",
    iron_mg_100g: 0.4,
    iron_type: "no_hemo",
    base_absorption: 0.04,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 700,
    defaultPortion: 40,
    step: 25,
    unit: "g",
    price_soles_100g: 2.2,
    iconName: "bakery_dining",
  },
  {
    food_id: "te",
    name: "Té negro / infusión",
    aliases: ["te", "té", "infusion"],
    category: "bebida",
    role: "lacteo",
    iron_mg_100g: 0,
    iron_type: "no_hemo",
    base_absorption: 0,
    vitamin_c_mg_100g: 0,
    calcium_mg_100g: 0,
    has_tannins: true,
    defaultPortion: 150,
    step: 50,
    unit: "ml",
    price_soles_100g: 0.15,
    iconName: "emoji_food_beverage",
  },
];

export const DEFAULT_PLATE_HERO_IMAGE = STITCH_PHOTO_HIGADO;
export const DEFAULT_SUGGESTION_IMAGE = STITCH_PHOTO_SANGRECITA;

export function normalizeFoodKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function lookupCatalogFood(
  food: Partial<DetectedFoodShape>
): CatalogFoodMeta | undefined {
  if (food.food_id) {
    const byId = STITCH_FOOD_CATALOG.find((item) => item.food_id === food.food_id);
    if (byId) return byId;
  }
  const key = normalizeFoodKey(food.name || "");
  if (!key) return undefined;
  return STITCH_FOOD_CATALOG.find(
    (item) =>
      normalizeFoodKey(item.name) === key ||
      item.aliases.some(
        (al) => normalizeFoodKey(al) === key || key.includes(normalizeFoodKey(al))
      )
  );
}

export function getFoodDisplayImage(food: Partial<DetectedFoodShape>): string | undefined {
  return lookupCatalogFood(food)?.imageUrl;
}

export function getFoodUnitAndQty(food: DetectedFoodShape): {
  qty: number;
  unit: "g" | "ml";
  step: number;
} {
  const meta = lookupCatalogFood(food);
  const isLiquid =
    food.quantity_ml != null ||
    food.unit === "ml" ||
    meta?.unit === "ml" ||
    food.category === "lacteo" ||
    food.category === "bebida";
  const unit: "g" | "ml" = isLiquid ? "ml" : "g";
  const qty = Math.round(
    Number(food.quantity_grams ?? food.quantity_ml ?? food.quantity ?? meta?.defaultPortion ?? 100)
  );
  const step = meta?.step ?? (unit === "ml" ? 50 : 25);
  return { qty, unit, step };
}

export function getFoodRoleLabel(food: DetectedFoodShape): {
  label: string;
  tone: "primary" | "optimal" | "secondary" | "muted";
  categoryFilter: "Hemo" | "Vegetal" | "Vitamina C" | "Lácteos";
} {
  const meta = lookupCatalogFood(food);
  if (meta?.role === "vitamina_c") {
    return { label: "Potenciador", tone: "optimal", categoryFilter: "Vitamina C" };
  }
  if (meta?.role === "lacteo" || food.category === "lacteo" || food.category === "bebida") {
    return { label: "Inhibidor", tone: "secondary", categoryFilter: "Lácteos" };
  }
  const { qty } = getFoodUnitAndQty(food);
  const totalMg = (((meta?.iron_mg_100g ?? 0.4) * qty) / 100).toFixed(1);
  if (meta?.iron_type === "hemo" || food.category === "carne") {
    return {
      label: `${totalMg} mg total`,
      tone: "primary",
      categoryFilter: "Hemo",
    };
  }
  return {
    label: `${totalMg} mg total`,
    tone: "muted",
    categoryFilter: "Vegetal",
  };
}

export function getChildDailyGoalMg(ageMonths: number): number {
  if (ageMonths < 12) return 1.0;
  if (ageMonths < 36) return 1.5;
  return 1.8;
}

export function formatChildAge(ageMonths: number): string {
  if (ageMonths < 12) return `${ageMonths} meses`;
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  const yearLabel = years === 1 ? "1 año" : `${years} años`;
  return months > 0 ? `${yearLabel} ${months} meses` : yearLabel;
}

export function formatShortAge(ageMonths: number): string {
  if (ageMonths < 12) return `${ageMonths}m`;
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  return months > 0 ? `${years}a ${months}m` : `${years}a`;
}

export function getInitials(firstName: string, lastName = ""): string {
  const a = firstName.trim().charAt(0).toUpperCase();
  const b = lastName.trim().charAt(0).toUpperCase();
  if (a && b) return `${a}${b}`;
  return firstName.trim().slice(0, 2).toUpperCase() || "IC";
}

export function formatTime12h(rawTime: string): string {
  if (!rawTime) return "12:30 PM";
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return rawTime;
  const h24 = Number(match[1]);
  const min = match[2];
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${min} ${suffix}`;
}

export function addHours12h(rawTime: string, hoursToAdd: number): string {
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "3:30 PM";
  const h24 = (Number(match[1]) + hoursToAdd) % 24;
  const min = match[2];
  return formatTime12h(`${String(h24).padStart(2, "0")}:${min}`);
}

export function timeToMinutes(rawTime: string): number {
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 12 * 60;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatDurationGap(minutes: number): string {
  const abs = Math.max(0, Math.round(minutes));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

export function formatMealShortSummary(foods: DetectedFoodShape[]): string {
  if (foods.length === 0) return "Comida";
  const ids = new Set(foods.map((f) => f.food_id || normalizeFoodKey(f.name)));
  if (ids.has("higado_pollo") && ids.has("jugo_naranja")) {
    return "Hígado de pollo + naranja";
  }
  if (ids.has("sangrecita") && ids.has("papa")) {
    return "Sangrecita con papa";
  }
  if (foods.length > 1) {
    const first = foods[0].name;
    const last = foods[foods.length - 1].name
      .replace(/^jugo de /i, "")
      .toLowerCase();
    return `${first} + ${last}`;
  }
  return foods[0].name;
}

export function estimateLocalPlateIron(
  foods: DetectedFoodShape[],
  ageMonths: number
): MealAnalysisShape {
  const resolved = foods.map((f) => {
    const meta = lookupCatalogFood(f);
    const { qty, unit } = getFoodUnitAndQty(f);
    return { f, meta, qty, unit };
  });

  const enhancers: Array<{ type: string; source: string; effect: string }> = [];
  const inhibitors: Array<{ type: string; source: string; effect: string }> = [];

  for (const { f, meta, qty } of resolved) {
    if (qty <= 0) continue;
    const vitC = meta?.vitamin_c_mg_100g ?? 0;
    if (vitC >= 20 && !enhancers.some((e) => e.source === (meta?.name || f.name))) {
      enhancers.push({
        type: "vitamin_c",
        source: meta?.name || f.name,
        effect: "aumenta absorción 3x",
      });
    }
    const calcium = meta?.calcium_mg_100g ?? 0;
    if (
      (calcium >= 100 || f.category === "lacteo") &&
      !inhibitors.some((i) => i.source === (meta?.name || f.name))
    ) {
      inhibitors.push({
        type: "calcium",
        source: meta?.name || f.name,
        effect: "El calcio reduce la absorción de hierro en ~50%",
      });
    }
    if (meta?.has_tannins && !inhibitors.some((i) => i.source === (meta?.name || f.name))) {
      inhibitors.push({
        type: "tannins",
        source: meta?.name || f.name,
        effect: "Los taninos reducen la absorción de hierro (~60%)",
      });
    }
  }

  const hasVitC = enhancers.some((e) => e.type === "vitamin_c");
  const hasCalcium = inhibitors.some((i) => i.type === "calcium");
  const hasTannins = inhibitors.some((i) => i.type === "tannins");

  let ironTotal = 0;
  let ironAbsorbable = 0;
  let baselineAbsorbable = 0;
  let costSoles = 0;
  const ironSources: MealAnalysisShape["iron_sources"] = [];

  for (const { f, meta, qty, unit } of resolved) {
    if (qty <= 0) continue;
    const ironPer100 = meta?.iron_mg_100g ?? 0.4;
    const ironType = meta?.iron_type ?? "no_hemo";
    const baseRate = meta?.base_absorption ?? 0.05;

    const total = (ironPer100 * qty) / 100;
    let rate = baseRate;
    if (ironType === "no_hemo" && hasVitC) {
      rate = Math.min(rate * 3, 0.2);
    }

    let inhFactor = 1;
    if (hasCalcium) inhFactor *= 0.5;
    if (hasTannins) inhFactor *= 0.4;

    const abs = total * rate * inhFactor;
    const baseAbs = total * baseRate * inhFactor;

    ironTotal += total;
    ironAbsorbable += abs;
    baselineAbsorbable += baseAbs;
    costSoles += ((meta?.price_soles_100g ?? 0.8) * qty) / 100;

    if (total > 0) {
      ironSources.push({
        food: meta?.name || f.name,
        quantity: qty,
        unit,
        iron_mg: Number(total.toFixed(2)),
        iron_absorbable_mg: Number(abs.toFixed(2)),
        type: ironType,
      });
    }
  }

  const dailyTarget = getChildDailyGoalMg(ageMonths);
  const absorptionRate = ironTotal > 0 ? ironAbsorbable / ironTotal : 0;
  const coveragePct = dailyTarget > 0 ? (ironAbsorbable / dailyTarget) * 100 : 0;
  const scoreBase = Math.round(
    Math.min(ironAbsorbable / Math.max(dailyTarget, 0.5), 1) * 50 +
      (hasVitC ? 25 : 0) +
      (inhibitors.length === 0 ? 25 : 5)
  );
  const score = Math.max(15, Math.min(100, inhibitors.length ? Math.min(scoreBase, 65) : scoreBase));

  const recommendations: string[] = [];
  if (hasVitC && ironTotal > 0) {
    recommendations.push(
      `Excelente combinación: la vitamina C de ${enhancers[0].source.toLowerCase()} potenció el hierro del plato.`
    );
  } else if (ironTotal > 0) {
    recommendations.push(
      "Sugerencia: acompaña el plato con limón, naranja o camu camu para aprovechar mejor el hierro."
    );
  }
  if (hasCalcium) {
    recommendations.push(
      "Los lácteos junto a comidas con hierro reducen su absorción. Sepáralos al menos 3 horas."
    );
  }

  return {
    iron_total_mg: Number(ironTotal.toFixed(2)),
    iron_absorbable_mg: Number(ironAbsorbable.toFixed(2)),
    baseline_absorbable_mg: Number(baselineAbsorbable.toFixed(2)),
    enhancer_gain_mg: Number(Math.max(0, ironAbsorbable - baselineAbsorbable).toFixed(2)),
    absorption_rate: Number(absorptionRate.toFixed(2)),
    daily_target_mg: dailyTarget,
    daily_coverage_pct: Number(coveragePct.toFixed(1)),
    estimated_cost_soles: Number(costSoles.toFixed(2)),
    enhancers,
    inhibitors,
    iron_sources: ironSources,
    recommendations,
    score,
  };
}
