import { getFirebaseClient } from "./firebase";
import {
  estimateLocalPlateIron,
  lookupCatalogFood,
  timeToMinutes,
  formatTime12h,
  formatDurationGap,
  addHours12h,
  type DetectedFoodShape,
  type MealAnalysisShape,
} from "./constants";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export type DetectedFoodItem = DetectedFoodShape;
export type MealAnalysis = MealAnalysisShape;

export interface ConflictItem {
  id?: string;
  tipo: string;
  severidad: "alta" | "media";
  diferencia_minutos?: number;
  mensaje: string;
  recomendacion: string;
  tiempo_optimo_espera_min?: number;
}

export interface MealRecord {
  meal_id: string;
  meal_date?: string;
  display_title?: string;
  timestamp: string;
  meal_time: string;
  meal_type: string;
  foods: DetectedFoodItem[];
  analysis: MealAnalysis;
  conflicts: ConflictItem[];
  recommendations: string[];
  score: number;
  image_gcs_path?: string | null;
  photoUrl?: string | null;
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

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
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

  // Sin respaldo ficticio: si falla, la pantalla debe decirlo
  const res = await fetchWithTimeout(
    `${API_BASE_URL}/api/analyze-food`,
    {
      method: "POST",
      headers,
      body: formData,
    },
    45000
  );

  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export function createLocalMealRecord(payload: {
  foods: DetectedFoodItem[];
  edad_meses: number;
  meal_type: string;
  meal_time: string;
  image_gcs_path?: string | null;
  photoUrl?: string | null;
}): MealRecord {
  const analysis = estimateLocalPlateIron(payload.foods, payload.edad_meses);
  const today = new Date().toLocaleDateString("en-CA");
  return {
    meal_id: `local_${Date.now()}`,
    meal_date: today,
    timestamp: `${today}T${payload.meal_time}:00`,
    meal_time: payload.meal_time,
    meal_type: payload.meal_type,
    foods: payload.foods,
    analysis,
    conflicts: [],
    recommendations: analysis.recommendations,
    score: analysis.score,
    image_gcs_path: payload.image_gcs_path || null,
    photoUrl: payload.photoUrl || null,
  };
}

export async function calculateMealIron(payload: {
  foods: DetectedFoodItem[];
  edad_meses: number;
  meal_type: string;
  meal_time: string;
  image_gcs_path?: string | null;
  photoUrl?: string | null;
  save?: boolean;
}): Promise<MealRecord> {
  try {
    const headers = await getAuthHeader();
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/calculate-iron`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          foods: payload.foods,
          edad_meses: payload.edad_meses,
          meal_type: payload.meal_type,
          meal_time: payload.meal_time,
          image_gcs_path: payload.image_gcs_path,
          save: payload.save ?? true,
        }),
      },
      3500
    );

    if (!res.ok) {
      throw new Error(await res.text());
    }
    const remote: MealRecord = await res.json();
    return { ...remote, photoUrl: payload.photoUrl || null };
  } catch {
    return createLocalMealRecord(payload);
  }
}

export async function fetchRecipes(params: {
  edadMeses: number;
  appliances?: string[];
  inventoryNames?: string[];
  consumedMg: number;
}): Promise<RecommendationsResponse | null> {
  try {
    const headers = await getAuthHeader();
    const qs = new URLSearchParams({
      edad_meses: String(params.edadMeses),
      consumed_mg: String(params.consumedMg),
    });
    if (params.appliances?.length) qs.set("appliances", params.appliances.join(","));
    if (params.inventoryNames?.length) qs.set("inventory", params.inventoryNames.join(","));

    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/recommendations?${qs.toString()}`,
      { headers },
      3000
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function deleteMealRemote(mealId: string): Promise<void> {
  try {
    const headers = await getAuthHeader();
    await fetchWithTimeout(
      `${API_BASE_URL}/api/meals/${encodeURIComponent(mealId)}`,
      {
        method: "DELETE",
        headers,
      },
      3000
    );
  } catch {
    // Eliminado en caché local si backend no responde
  }
}

export interface TimelineConflictView {
  id: string;
  gapLabel: string;
  ironMealTime: string;
  ironMealLabel: string;
  inhibitorMealTime: string;
  inhibitorMealLabel: string;
  inhibitorKindLabel: string;
  safeAfterTime: string;
  advice: string;
  conflictingMealIds: string[];
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Alimento que frena el hierro en una comida y por qué. */
function describeInhibitor(meal: MealRecord): { name: string; kind: string } {
  const tannin = meal.foods.find((f) => lookupCatalogFood(f)?.has_tannins);
  if (tannin) return { name: tannin.name, kind: "tiene taninos" };
  const dairy = meal.foods.find(
    (f) => f.category === "lacteo" || lookupCatalogFood(f)?.role === "lacteo"
  );
  if (dairy) return { name: dairy.name, kind: "lácteo" };
  const calcium = meal.foods.find(
    (f) => (lookupCatalogFood(f)?.calcium_mg_100g ?? 0) >= 100
  );
  if (calcium) return { name: calcium.name, kind: "tiene calcio" };
  return { name: meal.analysis.inhibitors[0]?.source || "Bebida o lácteo", kind: "frena el hierro" };
}

export function detectChildMealConflicts(meals: MealRecord[]): TimelineConflictView[] {
  const enriched = meals.map((meal) => {
    const hasIron =
      meal.analysis.iron_total_mg >= 0.8 ||
      meal.foods.some((f) => (lookupCatalogFood(f)?.iron_mg_100g ?? 0) >= 1.0);
    const hasInhibitor =
      meal.analysis.inhibitors.length > 0 ||
      meal.foods.some((f) => {
        const meta = lookupCatalogFood(f);
        return (
          (meta?.calcium_mg_100g ?? 0) >= 100 ||
          Boolean(meta?.has_tannins) ||
          f.category === "lacteo"
        );
      });
    return { meal, mins: timeToMinutes(meal.meal_time), hasIron, hasInhibitor };
  });

  const results: TimelineConflictView[] = [];
  for (let i = 0; i < enriched.length; i += 1) {
    const a = enriched[i];
    if (a.hasIron && a.hasInhibitor) {
      const inhibitor = describeInhibitor(a.meal);
      const safeAt = addHours12h(a.meal.meal_time, 3);
      results.push({
        id: `intra_${a.meal.meal_id}`,
        gapLabel: "Misma comida",
        ironMealTime: formatTime12h(a.meal.meal_time),
        ironMealLabel: capitalize(a.meal.meal_type),
        inhibitorMealTime: formatTime12h(a.meal.meal_time),
        inhibitorMealLabel: inhibitor.name,
        inhibitorKindLabel: inhibitor.kind,
        safeAfterTime: safeAt,
        advice: `${inhibitor.name} en la misma comida hace que aproveche menos el hierro. La próxima vez, espera hasta las ${safeAt}.`,
        conflictingMealIds: [a.meal.meal_id],
      });
    }

    for (let j = i + 1; j < enriched.length; j += 1) {
      const b = enriched[j];
      const diff = Math.abs(a.mins - b.mins);
      if (diff <= 150 && ((a.hasIron && b.hasInhibitor) || (b.hasIron && a.hasInhibitor))) {
        const ironEntry = a.hasIron ? a : b;
        const inhEntry = a.hasIron ? b : a;
        const inhibitor = describeInhibitor(inhEntry.meal);
        const safeAt = addHours12h(ironEntry.meal.meal_time, 3);
        const ironMeal = ironEntry.meal.meal_type;
        const ofIronMeal = ironMeal === "cena" ? "de la cena" : `del ${ironMeal}`;
        results.push({
          id: `pair_${ironEntry.meal.meal_id}_${inhEntry.meal.meal_id}`,
          gapLabel: formatDurationGap(diff),
          ironMealTime: formatTime12h(ironEntry.meal.meal_time),
          ironMealLabel: capitalize(ironMeal),
          inhibitorMealTime: formatTime12h(inhEntry.meal.meal_time),
          inhibitorMealLabel: inhibitor.name,
          inhibitorKindLabel: inhibitor.kind,
          safeAfterTime: safeAt,
          advice: `${inhibitor.name} muy cerca ${ofIronMeal} hace que aproveche menos el hierro. La próxima vez, espera hasta las ${safeAt}.`,
          conflictingMealIds: [inhEntry.meal.meal_id],
        });
      }
    }
  }
  return results;
}
