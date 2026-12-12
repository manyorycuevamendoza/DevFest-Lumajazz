"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { analyzeFoodPhoto, calculateMealIron, type DetectedFoodItem } from "@/lib/api";
import {
  estimateLocalPlateIron,
  getFoodRoleLabel,
  getFoodUnitAndQty,
  normalizeFoodKey,
  STITCH_FOOD_CATALOG,
} from "@/lib/constants";
import { useAppState } from "@/lib/store";
import { BottomNav } from "@/components/layout/BottomNav";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";

const INITIAL_PLATE: DetectedFoodItem[] = [
  {
    food_id: "higado_pollo",
    name: "Hígado de pollo",
    quantity_grams: 100,
    confidence: 0.96,
    category: "carne",
  },
  {
    food_id: "arroz_blanco",
    name: "Arroz blanco",
    quantity_grams: 150,
    confidence: 0.91,
    category: "cereal",
  },
  {
    food_id: "jugo_naranja",
    name: "Jugo de naranja",
    quantity_ml: 200,
    confidence: 0.94,
    category: "fruta",
  },
];

const CATEGORIES = ["Todos", "Hemo", "Vegetal", "Vitamina C", "Lácteos"] as const;

export default function CapturePage() {
  const router = useRouter();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const { activeChild, addMealForActiveChild } = useAppState();

  const [foods, setFoods] = useState<DetectedFoodItem[]>(INITIAL_PLATE);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("Todos");
  const [mealTime, setMealTime] = useState("12:30");
  const [mealType, setMealType] = useState("almuerzo");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [imageGcsPath, setImageGcsPath] = useState<string | null>(null);
  const [loadingModal, setLoadingModal] = useState(false);
  const [loadingText, setLoadingText] = useState("Identificando alimentos...");

  const liveEstimate = useMemo(
    () => estimateLocalPlateIron(foods, activeChild.ageMonths),
    [foods, activeChild.ageMonths]
  );

  const searchSuggestions = useMemo(() => {
    const q = normalizeFoodKey(searchQuery);
    if (!q) return [];
    return STITCH_FOOD_CATALOG.filter(
      (item) =>
        normalizeFoodKey(item.name).includes(q) ||
        item.aliases.some((al) => normalizeFoodKey(al).includes(q))
    ).slice(0, 6);
  }, [searchQuery]);

  const filteredFoods = useMemo(() => {
    if (selectedCategory === "Todos") return foods;
    return foods.filter(
      (f) => getFoodRoleLabel(f).categoryFilter === selectedCategory
    );
  }, [foods, selectedCategory]);

  const handlePhotoSelect = async (file: File) => {
    setLoadingText("Identificando alimentos...");
    setLoadingModal(true);
    setPhotoPreview(URL.createObjectURL(file));

    try {
      const res = await analyzeFoodPhoto({
        file,
        edadMeses: activeChild.ageMonths,
        mealType,
        mealTime,
        scanMode: "meal",
      });
      if (res.detected_foods?.length) {
        setFoods(res.detected_foods);
      }
      if (res.meal_type) setMealType(res.meal_type);
      setImageGcsPath(res.image_gcs_path || null);
    } finally {
      setLoadingModal(false);
    }
  };

  const adjustQuantity = (targetIndex: number, delta: number) => {
    setFoods((prev) =>
      prev
        .map((food, idx) => {
          if (idx !== targetIndex) return food;
          const { qty, unit } = getFoodUnitAndQty(food);
          const next = Math.max(0, qty + delta);
          if (next === 0) return null;
          return unit === "ml"
            ? { ...food, quantity_ml: next, quantity_grams: null }
            : { ...food, quantity_grams: next, quantity_ml: null };
        })
        .filter((item): item is DetectedFoodItem => item !== null)
    );
  };

  const handleAddFromSearch = (foodId: string) => {
    const meta = STITCH_FOOD_CATALOG.find((item) => item.food_id === foodId);
    if (!meta) return;
    setFoods((prev) => {
      const existingIdx = prev.findIndex(
        (f) => f.food_id === meta.food_id || f.name === meta.name
      );
      if (existingIdx !== -1) {
        const existing = prev[existingIdx];
        const { qty, unit, step } = getFoodUnitAndQty(existing);
        return prev.map((item, i) =>
          i === existingIdx
            ? unit === "ml"
              ? { ...item, quantity_ml: qty + step, quantity_grams: null }
              : { ...item, quantity_grams: qty + step, quantity_ml: null }
            : item
        );
      }
      return [
        ...prev,
        {
          food_id: meta.food_id,
          name: meta.name,
          quantity_grams: meta.unit === "g" ? meta.defaultPortion : null,
          quantity_ml: meta.unit === "ml" ? meta.defaultPortion : null,
          confidence: 1,
          category: meta.category,
        },
      ];
    });
    setSearchQuery("");
  };

  const handleCalculate = async () => {
    if (foods.length === 0) return;
    setLoadingText("Calculando hierro absorbible...");
    setLoadingModal(true);

    const h24 = Number(mealTime.split(":")[0] || 12);
    const inferredMealType =
      h24 < 11
        ? "desayuno"
        : h24 < 15
        ? "almuerzo"
        : h24 < 18
        ? "snack"
        : "cena";

    try {
      const saved = await calculateMealIron({
        foods,
        edad_meses: activeChild.ageMonths,
        meal_type: inferredMealType,
        meal_time: mealTime,
        image_gcs_path: imageGcsPath,
        photoUrl: photoPreview,
        save: true,
      });
      addMealForActiveChild(saved);
      router.push("/");
    } finally {
      setLoadingModal(false);
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col">
      {/* Header: Botón volver + título Registrar comida */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-5 py-3 flex items-center gap-3">
        <Link
          href="/"
          aria-label="Volver al resumen"
          className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-light-on-surface hover:bg-light-surface-container-lowest active:scale-95 transition-transform duration-state-change"
        >
          <MaterialIcon name="arrow_back" className="text-[22px]" />
        </Link>
        <h1 className="font-headline text-title-lg text-light-on-surface">
          Registrar comida
        </h1>
      </header>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handlePhotoSelect(file);
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handlePhotoSelect(file);
        }}
      />

      {/* Main Content */}
      <main className="flex-1 px-5 pt-4 pb-[220px] flex flex-col gap-4">
        {/* ESTADO A — Selección / Captura */}
        <section className="bg-light-surface-container-lowest rounded-lg p-5 shadow-[0_4px_16px_rgba(28,25,23,0.05)] border border-light-outline-variant flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="min-h-[48px] px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-md flex items-center justify-center gap-gutter-xs hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change"
            >
              <MaterialIcon name="photo_camera" className="text-[20px]" />
              <span>Tomar foto</span>
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[48px] px-gutter-md rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-md flex items-center justify-center gap-gutter-xs hover:bg-light-surface-container-high active:scale-95 transition-transform duration-state-change"
            >
              <MaterialIcon
                name="photo_library"
                className="text-[20px] text-light-outline"
              />
              <span>Galería</span>
            </button>
          </div>

          <label className="relative flex items-center">
            <MaterialIcon
              name="search"
              className="text-[20px] text-light-outline absolute left-gutter-md pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alimento (ej. sangrecita, quinua)..."
              className="w-full min-h-[44px] pl-10 pr-gutter-md rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          {searchSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-gutter-xs">
              {searchSuggestions.map((item) => (
                <button
                  key={item.food_id}
                  type="button"
                  onClick={() => handleAddFromSearch(item.food_id)}
                  className="inline-flex items-center gap-1 min-h-[36px] px-gutter-md rounded-full bg-light-card-hemo border border-light-error-border/60 font-label text-label-sm text-light-on-surface active:scale-95"
                >
                  <MaterialIcon name="add" className="text-[16px] text-light-primary" />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* ESTADO C — Confirmación y Edición */}
        <div className="flex flex-col gap-gutter-md">
          {/* Filtros horizontales */}
          <div
            className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs"
            role="group"
            aria-label="Categorías de alimentos"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] px-gutter-lg rounded-full font-label text-label-md shrink-0 active:scale-95 transition-transform ${
                    active
                      ? "bg-light-primary text-light-on-primary"
                      : "bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Lista editable */}
          <section
            className="flex flex-col gap-gutter-sm"
            aria-label="Alimentos seleccionados"
          >
            {filteredFoods.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant text-center">
                <p className="font-body text-body-md text-light-outline">
                  No hay alimentos en esta categoría. Busca arriba o cambia de filtro.
                </p>
              </div>
            ) : (
              filteredFoods.map((food) => {
                const actualIndex = foods.indexOf(food);
                const { qty, unit, step } = getFoodUnitAndQty(food);
                const role = getFoodRoleLabel(food);
                const roleColor =
                  role.tone === "primary"
                    ? "text-light-primary"
                    : role.tone === "optimal"
                    ? "text-light-optimal"
                    : role.tone === "secondary"
                    ? "text-light-secondary"
                    : "text-light-outline";

                return (
                  <article
                    key={`${food.food_id || food.name}_${actualIndex}`}
                    className="bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-[0_4px_16px_rgba(28,25,23,0.05)] border border-light-outline-variant flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <FoodAvatar
                        foodName={food.name}
                        foodId={food.food_id}
                        category={food.category}
                        size="sm"
                      />
                      <div className="flex flex-col min-w-0">
                        <h2 className="font-title text-title-md text-light-on-surface truncate">
                          {food.name}
                        </h2>
                        <span
                          className={`font-label text-label-sm tabular-nums ${roleColor}`}
                        >
                          {role.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustQuantity(actualIndex, -step)}
                        aria-label={`Disminuir ${food.name}`}
                        className="w-[44px] h-[44px] rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-light-surface-container-high active:scale-95 transition-transform"
                      >
                        <MaterialIcon name="remove" className="text-[18px]" />
                      </button>

                      <span className="min-w-14 text-center font-mono text-mono-md text-light-on-surface tabular-nums">
                        {qty}
                        {unit}
                      </span>

                      <button
                        type="button"
                        onClick={() => adjustQuantity(actualIndex, step)}
                        aria-label={`Aumentar ${food.name}`}
                        className="w-[44px] h-[44px] rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:bg-light-surface-container-high active:scale-95 transition-transform"
                      >
                        <MaterialIcon name="add" className="text-[18px]" />
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </div>
      </main>

      {/* ESTADO B — Overlay Modal Bloqueante a Pantalla Completa */}
      {loadingModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="loading-modal-text"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center px-page-margin"
        >
          <div className="bg-light-surface-container-lowest rounded-lg p-gutter-xl shadow-[0_8px_32px_rgba(28,25,23,0.18)] border border-light-outline-variant flex flex-col items-center gap-gutter-md w-full max-w-[280px] text-center">
            <div
              className="w-[48px] h-[48px] rounded-full border-4 border-light-primary-tint border-t-light-primary animate-spin"
              aria-hidden="true"
            />
            <p
              id="loading-modal-text"
              className="font-title text-title-md text-light-on-surface"
            >
              {loadingText}
            </p>
          </div>
        </div>
      )}

      {/* Barra fija inferior (Estado C) */}
      <div className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[390px] z-20 px-page-margin pb-gutter-sm">
        <div className="bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-[0_-4px_20px_rgba(28,25,23,0.08)] border border-light-outline-variant flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label className="flex items-center gap-gutter-xs">
              <MaterialIcon
                name="schedule"
                className="text-[16px] text-light-outline"
              />
              <input
                type="time"
                value={mealTime}
                onChange={(e) => setMealTime(e.target.value)}
                aria-label="Hora de consumo"
                className="min-h-[36px] px-gutter-sm rounded-md bg-light-surface border border-light-outline-variant font-mono text-label-md text-light-on-surface tabular-nums focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
            <span className="font-mono text-mono-md text-light-primary tabular-nums">
              {liveEstimate.iron_absorbable_mg.toFixed(1)} mg absorbible
            </span>
          </div>

          <button
            type="button"
            disabled={foods.length === 0 || loadingModal}
            onClick={() => void handleCalculate()}
            className="w-full inline-flex items-center justify-center min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container active:scale-95 transition-transform duration-state-change disabled:opacity-50"
          >
            <span>Calcular hierro absorbible</span>
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
