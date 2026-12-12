import { getFirebaseClient } from "./firebase";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export interface DetectedFoodItem {
  food_id?: string;
  name: string;
  quantity_grams?: number | null;
  quantity_ml?: number | null;
  quantity?: number;
  unit?: string;
  confidence: number;
  category: string;
}

export interface ConflictItem {
  id?: string;
  tipo: string;
  severidad: "alta" | "media";
  diferencia_minutos?: number;
  mensaje: string;
  recomendacion: string;
  tiempo_optimo_espera_min?: number;
}

export interface MealAnalysis {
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

export interface MealRecord {
  meal_id: string;
  timestamp: string;
  meal_time: string;
  meal_type: string;
  foods: DetectedFoodItem[];
  analysis: MealAnalysis;
  conflicts: ConflictItem[];
  recommendations: string[];
  score: number;
  image_gcs_path?: string | null;
}

export interface RecipeRecommendation {
  id: string;
  name: string;
  description: string;
  meal_type: string;
  appliances: string[];
  prep_minutes: number;
  iron_total_mg: number;
  iron_absorbable_mg: number;
  score: number;
  total_cost_soles: number;
  out_of_pocket_soles: number;
  matched_ingredients: string[];
  missing_ingredients: string[];
  ingredients: Array<{ name: string; quantity: number; unit: string }>;
  tip: string;
}

export interface RecommendationsResponse {
  daily_target_mg: number;
  consumed_absorbable_mg: number;
  remaining_absorbable_mg: number;
  schedule_tips: string[];
  recipes: RecipeRecommendation[];
}

async function getAuthHeader(): Promise<Record<string, string>> {
  const { auth } = getFirebaseClient();
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    return { Authorization: `Bearer ${token}` };
  }
  return { Authorization: "Bearer demo-token" };
}

export async function analyzeFoodPhoto(params: {
  file: File;
  edadMeses: number;
  mealType?: string;
  mealTime?: string;
  scanMode?: "meal" | "fridge";
}): Promise<{
  source: string;
  meal_type: string;
  meal_time: string;
  image_gcs_path?: string | null;
  detected_foods: DetectedFoodItem[];
}> {
  const headers = await getAuthHeader();
  const formData = new FormData();
  formData.append("image", params.file);
  formData.append("edad_meses", String(params.edadMeses));
  formData.append("meal_type", params.mealType || "almuerzo");
  if (params.mealTime) formData.append("meal_time", params.mealTime);
  formData.append("scan_mode", params.scanMode || "meal");

  const res = await fetch(`${API_BASE_URL}/api/analyze-food`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error ${res.status} al analizar la imagen.`);
  }
  return res.json();
}

export async function calculateMealIron(payload: {
  foods: DetectedFoodItem[];
  edad_meses: number;
  meal_type: string;
  meal_time: string;
  image_gcs_path?: string | null;
  save?: boolean;
}): Promise<MealRecord> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_BASE_URL}/api/calculate-iron`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify({ ...payload, save: payload.save ?? true }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Error ${res.status} al calcular el hierro.`);
  }
  return res.json();
}

export async function fetchDemoPresets(): Promise<{
  meal_presets: Array<{
    id: string;
    label: string;
    meal_type: string;
    meal_time: string;
    foods: DetectedFoodItem[];
  }>;
  fridge_preset: Array<{
    food_id?: string;
    name: string;
    quantity: number;
    unit: string;
    category: string;
    confidence: number;
    isInhibitor?: boolean;
  }>;
}> {
  const res = await fetch(`${API_BASE_URL}/api/demo-presets`);
  if (!res.ok) {
    throw new Error("No se pudieron cargar los escenarios de demo.");
  }
  return res.json();
}

export async function fetchRecipes(params: {
  edadMeses: number;
  appliances: string[];
  inventoryNames: string[];
  consumedMg: number;
}): Promise<RecommendationsResponse> {
  const headers = await getAuthHeader();
  const qs = new URLSearchParams({
    edad_meses: String(params.edadMeses),
    consumed_mg: String(params.consumedMg),
  });
  if (params.appliances.length) qs.set("appliances", params.appliances.join(","));
  if (params.inventoryNames.length) qs.set("inventory", params.inventoryNames.join(","));

  const res = await fetch(`${API_BASE_URL}/api/recommendations?${qs.toString()}`, {
    headers,
  });
  if (!res.ok) {
    throw new Error("No se pudieron obtener las recetas sugeridas.");
  }
  return res.json();
}

export async function deleteMealRemote(mealId: string): Promise<void> {
  const headers = await getAuthHeader();
  await fetch(`${API_BASE_URL}/api/meals/${encodeURIComponent(mealId)}`, {
    method: "DELETE",
    headers,
  });
}
