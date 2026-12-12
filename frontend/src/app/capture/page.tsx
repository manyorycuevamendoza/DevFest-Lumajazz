"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Plus, Sparkles } from "lucide-react";
import {
  analyzeFoodPhoto,
  calculateMealIron,
  fetchDemoPresets,
  type DetectedFoodItem,
} from "@/lib/api";
import { MEAL_TYPES, QUICK_PERUVIAN_FOODS } from "@/lib/constants";
import { useAppState } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FoodCard } from "@/components/food/FoodCard";

function currentTimeString(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export default function CapturePage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const { profile, addMealRecord } = useAppState();

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageGcsPath, setImageGcsPath] = useState<string | null>(null);
  const [mealType, setMealType] = useState<string>("almuerzo");
  const [mealTime, setMealTime] = useState<string>(() => currentTimeString());
  const [foods, setFoods] = useState<DetectedFoodItem[]>([]);
  const [manualFoodName, setManualFoodName] = useState(
    QUICK_PERUVIAN_FOODS[0].name
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoUpload = async (file: File) => {
    setError(null);
    setAnalyzing(true);
    setPreviewUrl(URL.createObjectURL(file));

    try {
      const res = await analyzeFoodPhoto({
        file,
        edadMeses: profile.ageMonths,
        mealType,
        mealTime,
        scanMode: "meal",
      });
      setFoods(res.detected_foods);
      if (res.meal_type) setMealType(res.meal_type);
      setImageGcsPath(res.image_gcs_path || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos analizar la imagen con Gemini. Puedes elegir un escenario de demo o agregar alimentos manualmente."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const applyDemoPreset = async (presetIndex: number) => {
    setError(null);
    setAnalyzing(true);
    try {
      const res = await fetchDemoPresets();
      const preset = res.meal_presets[presetIndex] || res.meal_presets[0];
      setFoods(preset.foods);
      setMealType(preset.meal_type);
      setMealTime(preset.meal_time);
    } catch {
      const fallbacks: DetectedFoodItem[][] = [
        [
          { food_id: "higado_pollo", name: "Hígado de pollo", quantity_grams: 100, confidence: 0.95, category: "carne" },
          { food_id: "arroz_blanco", name: "Arroz blanco", quantity_grams: 150, confidence: 0.89, category: "cereal" },
          { food_id: "jugo_naranja", name: "Naranja, jugo", quantity_ml: 200, confidence: 0.92, category: "fruta" },
        ],
        [
          { food_id: "yogurt", name: "Yogurt natural", quantity_ml: 200, confidence: 0.94, category: "lacteo" },
          { food_id: "galletas", name: "Galletas", quantity_grams: 50, confidence: 0.88, category: "cereal" },
        ],
      ];
      setFoods(fallbacks[presetIndex] || fallbacks[0]);
      setMealType(presetIndex === 1 ? "snack" : "almuerzo");
      setMealTime(presetIndex === 1 ? "14:00" : "12:30");
    } finally {
      setAnalyzing(false);
    }
  };

  const updateFoodQuantity = (idx: number, nextQty: number) => {
    setFoods((prev) =>
      prev.map((f, i) => {
        if (i !== idx) return f;
        const isLiquid =
          f.quantity_ml != null ||
          f.category === "lacteo" ||
          f.category === "bebida";
        return isLiquid
          ? { ...f, quantity_ml: nextQty, quantity_grams: null }
          : { ...f, quantity_grams: nextQty, quantity_ml: null };
      })
    );
  };

  const removeFood = (idx: number) => {
    setFoods((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddManualFood = () => {
    const found = QUICK_PERUVIAN_FOODS.find((q) => q.name === manualFoodName);
    if (!found) return;
    setFoods((prev) => [
      ...prev,
      {
        food_id: found.food_id,
        name: found.name,
        quantity_grams: found.unit === "g" ? found.quantity : null,
        quantity_ml: found.unit === "ml" ? found.quantity : null,
        confidence: 1.0,
        category: found.category,
      },
    ]);
  };

  const handleCalculate = async () => {
    if (foods.length === 0) return;
    setCalculating(true);
    setError(null);
    try {
      const result = await calculateMealIron({
        foods,
        edad_meses: profile.ageMonths,
        meal_type: mealType,
        meal_time: mealTime,
        image_gcs_path: imageGcsPath,
        save: true,
      });
      addMealRecord(result);
      router.push(`/result?id=${encodeURIComponent(result.meal_id)}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos conectar con el backend nutricional. Verifica que FastAPI esté ejecutándose en el puerto 8000."
      );
    } finally {
      setCalculating(false);
    }
  };

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[24px] font-bold text-ink">Registrar comida</h1>
        <p className="text-[15px] text-muted">
          Toma una foto del plato o carga un escenario de prueba para analizar la biodisponibilidad.
        </p>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handlePhotoUpload(file);
        }}
      />

      <Card className="space-y-3">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Vista previa del plato de comida"
            className="w-full h-48 object-cover rounded-md border border-[rgba(26,31,28,0.12)]"
          />
        )}

        <Button
          type="button"
          variant={foods.length === 0 ? "primary" : "secondary"}
          onClick={() => fileRef.current?.click()}
          disabled={analyzing}
        >
          <Camera className="w-5 h-5" aria-hidden="true" />
          <span>
            {analyzing
              ? "Gemini está analizando el plato..."
              : previewUrl
              ? "Tomar otra foto"
              : "Tomar foto o subir imagen"}
          </span>
        </Button>

        <div className="pt-1 space-y-2">
          <p className="text-[13px] font-medium text-muted flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-action" aria-hidden="true" />
            <span>Escenarios rápidos de demostración:</span>
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => void applyDemoPreset(0)}
              className="text-left text-[14px] font-medium text-ink bg-white border border-[rgba(26,31,28,0.12)] rounded-md px-3.5 py-2.5 min-h-[44px] hover:border-action"
            >
              1. Almuerzo (12:30): Hígado + Arroz + Jugo de naranja
            </button>
            <button
              type="button"
              onClick={() => void applyDemoPreset(1)}
              className="text-left text-[14px] font-medium text-ink bg-white border border-[rgba(26,31,28,0.12)] rounded-md px-3.5 py-2.5 min-h-[44px] hover:border-action"
            >
              2. Snack (14:00): Yogurt natural + Galletas (Conflicto calcio)
            </button>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        <div>
          <span className="block text-[14px] font-medium text-ink mb-2">
            Tipo de comida
          </span>
          <div className="grid grid-cols-4 gap-2">
            {MEAL_TYPES.map((mt) => {
              const active = mealType === mt.id;
              return (
                <button
                  key={mt.id}
                  type="button"
                  onClick={() => setMealType(mt.id)}
                  className={`min-h-[44px] rounded-md text-[14px] font-medium transition-colors ${
                    active
                      ? "bg-action text-white"
                      : "bg-g-alt text-ink hover:bg-[#e5ece3]"
                  }`}
                >
                  {mt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="meal-time"
            className="block text-[14px] font-medium text-ink mb-1.5"
          >
            Hora de consumo (para el reloj de conflictos)
          </label>
          <input
            id="meal-time"
            type="time"
            value={mealTime}
            onChange={(e) => setMealTime(e.target.value)}
            className="field-input font-mono-num"
          />
        </div>
      </div>

      {foods.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-[18px] font-semibold text-ink">
            Alimentos detectados ({foods.length})
          </h2>
          {foods.map((food, idx) => (
            <FoodCard
              key={`${food.name}_${idx}`}
              food={food}
              onUpdateQuantity={(qty) => updateFoodQuantity(idx, qty)}
              onRemove={() => removeFood(idx)}
            />
          ))}
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="manual-plate-food"
          className="block text-[14px] font-medium text-ink"
        >
          Agregar alimento que falte
        </label>
        <div className="flex gap-2">
          <select
            id="manual-plate-food"
            value={manualFoodName}
            onChange={(e) => setManualFoodName(e.target.value)}
            className="field-input flex-1"
          >
            {QUICK_PERUVIAN_FOODS.map((f) => (
              <option key={f.food_id} value={f.name}>
                {f.emoji} {f.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddManualFood}
            className="btn-secondary shrink-0 px-4"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Agregar</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-[14px] text-danger bg-[rgba(220,38,38,0.08)] rounded-md px-4 py-3">
          {error}
        </p>
      )}

      {foods.length > 0 && (
        <Button
          type="button"
          variant="primary"
          disabled={calculating}
          onClick={() => void handleCalculate()}
        >
          <span>
            {calculating
              ? "Calculando hierro absorbible..."
              : "Calcular hierro absorbible"}
          </span>
        </Button>
      )}
    </section>
  );
}
