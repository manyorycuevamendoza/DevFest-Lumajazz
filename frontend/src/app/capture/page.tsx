"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  analyzeFoodPhoto,
  calculateMealIron,
  createLocalMealRecord,
  type DetectedFoodItem,
} from "@/lib/api";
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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

const CATEGORIES = ["Todos", "Hierro", "Vitamina C"] as const;

function inferMealType(time: string): string {
  const h24 = Number(time.split(":")[0] || 12);
  if (h24 < 11) return "desayuno";
  if (h24 < 15) return "almuerzo";
  if (h24 < 18) return "snack";
  return "cena";
}

export default function CapturePage() {
  const router = useRouter();
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const { activeChild, addMealForActiveChild } = useAppState();

  const [foods, setFoods] = useState<DetectedFoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof CATEGORIES)[number]>("Todos");
  // Hora actual del dispositivo (la página solo se monta en el cliente)
  const [mealTime, setMealTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const [mealType, setMealType] = useState(() => inferMealType(mealTime));
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [imageGcsPath, setImageGcsPath] = useState<string | null>(null);
  const [loadingModal, setLoadingModal] = useState(false);
  const [loadingText, setLoadingText] = useState("Identificando alimentos...");
  const [scanError, setScanError] = useState<string | null>(null);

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
    if (selectedCategory === "Hierro") {
      return foods.filter((f) => {
        const cat = getFoodRoleLabel(f).categoryFilter;
        return cat === "Hemo" || cat === "Vegetal";
      });
    }
    return foods.filter(
      (f) => getFoodRoleLabel(f).categoryFilter === "Vitamina C"
    );
  }, [foods, selectedCategory]);

  const handlePhotoSelect = async (file: File) => {
    setLoadingText("Identificando alimentos...");
    setLoadingModal(true);
    setScanError(null);
    setImageGcsPath(null);
    setPhotoPreview(URL.createObjectURL(file));

    try {
      const res = await analyzeFoodPhoto({
        file,
        edadMeses: activeChild.ageMonths,
        mealType,
        mealTime,
        scanMode: "meal",
      });
      setFoods(res.detected_foods || []);
      if (!res.detected_foods?.length) {
        setScanError("No reconocimos alimentos en la foto. Prueba con otra o búscalos arriba.");
      }
      if (res.meal_type) setMealType(res.meal_type);
      setImageGcsPath(res.image_gcs_path || null);
    } catch {
      setScanError("No pudimos analizar la foto. Intenta de nuevo o busca los alimentos arriba.");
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

  const handleCalculate = () => {
    if (foods.length === 0) return;

    const payload = {
      foods,
      edad_meses: activeChild.ageMonths,
      meal_type: inferMealType(mealTime),
      meal_time: mealTime,
      image_gcs_path: imageGcsPath,
      photoUrl: photoPreview,
      save: true,
    };

    const localRecord = createLocalMealRecord(payload);
    addMealForActiveChild(localRecord);
    void calculateMealIron(payload);
    router.push("/");
  };

  return (
    <>
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col">
      {/* Header: Botón volver + título Registrar comida */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-5 py-3 flex items-center gap-3">
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="hover:bg-light-surface-container-lowest"
        >
          <Link href="/" aria-label="Volver al resumen">
            <MaterialIcon name="arrow_back" className="text-[22px]" />
          </Link>
        </Button>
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
          e.target.value = "";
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
          e.target.value = "";
          if (file) void handlePhotoSelect(file);
        }}
      />

      {/* Main Content */}
      <main className="flex-1 px-5 pt-4 pb-[220px] flex flex-col gap-4">
        {/* ESTADO A — Selección / Captura */}
        <Card className="p-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <Button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="px-gutter-md py-0 text-label-md gap-gutter-xs"
            >
              <MaterialIcon name="photo_camera" className="text-[20px]" />
              <span>Tomar foto</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => galleryInputRef.current?.click()}
              className="px-gutter-md py-0 text-label-md gap-gutter-xs"
            >
              <MaterialIcon
                name="photo_library"
                className="text-[20px] text-light-outline"
              />
              <span>Galería</span>
            </Button>
          </div>

          <label className="relative flex items-center">
            <MaterialIcon
              name="search"
              className="text-[20px] text-light-outline absolute left-gutter-md pointer-events-none"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar alimento (ej. sangrecita, quinua)..."
              className="min-h-[44px] pl-10 pr-gutter-md rounded-full"
            />
          </label>

          {searchSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-gutter-xs">
              {searchSuggestions.map((item) => (
                <Button
                  key={item.food_id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddFromSearch(item.food_id)}
                  className="bg-light-card-hemo border-light-error-border/60 gap-1"
                >
                  <MaterialIcon
                    name="add"
                    className="text-[16px] text-light-primary"
                  />
                  <span>{item.name}</span>
                </Button>
              ))}
            </div>
          )}
        </Card>

        {scanError && (
          <p role="alert" className="font-body text-body-md text-light-primary text-center text-pretty">
            {scanError}
          </p>
        )}

        {/* ESTADO C — Confirmación y Edición */}
        <div className="flex flex-col gap-gutter-md">
          {/* Filtros horizontales */}
          <div
            className="grid grid-cols-3 gap-gutter-sm"
            role="group"
            aria-label="Categorías de alimentos"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <Button
                  key={cat}
                  type="button"
                  variant={active ? "default" : "outline"}
                  size="md"
                  onClick={() => setSelectedCategory(cat)}
                  className="px-gutter-sm"
                >
                  {cat}
                </Button>
              );
            })}
          </div>

          {/* Lista editable */}
          <section
            className="flex flex-col gap-gutter-sm"
            aria-label="Alimentos seleccionados"
          >
            {filteredFoods.length === 0 ? (
              <Card className="p-gutter-lg text-center">
                <p className="font-body text-body-md text-light-outline">
                  {foods.length === 0
                    ? "Toma una foto o busca un alimento para empezar."
                    : "No hay alimentos en esta categoría. Busca arriba o cambia de filtro."}
                </p>
              </Card>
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
                  <Card
                    key={`${food.food_id || food.name}_${actualIndex}`}
                    className="p-gutter-md flex items-center justify-between gap-gutter-sm"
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
                      <Button
                        type="button"
                        variant="surface"
                        size="icon"
                        onClick={() => adjustQuantity(actualIndex, -step)}
                        aria-label={`Disminuir ${food.name}`}
                        className="rounded-full"
                      >
                        <MaterialIcon name="remove" className="text-[18px]" />
                      </Button>

                      <span className="min-w-14 text-center font-mono text-mono-md text-light-on-surface tabular-nums">
                        {qty}
                        {unit}
                      </span>

                      <Button
                        type="button"
                        variant="surface"
                        size="icon"
                        onClick={() => adjustQuantity(actualIndex, step)}
                        aria-label={`Aumentar ${food.name}`}
                        className="rounded-full"
                      >
                        <MaterialIcon name="add" className="text-[18px]" />
                      </Button>
                    </div>
                  </Card>
                );
              })
            )}
          </section>
        </div>
      </main>

      {/* ESTADO B — Overlay Modal Bloqueante a Pantalla Completa */}
      <Dialog open={loadingModal}>
        <DialogContent
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
          className="flex flex-col items-center gap-gutter-md text-center"
        >
          <div
            className="w-[48px] h-[48px] rounded-full border-4 border-light-primary-tint border-t-light-primary animate-spin"
            aria-hidden="true"
          />
          <DialogTitle id="loading-modal-text">{loadingText}</DialogTitle>
        </DialogContent>
      </Dialog>

      {/* Barra fija inferior (Estado C) */}
      <div className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[390px] z-20 px-page-margin pb-gutter-sm">
        <Card className="p-gutter-md shadow-[0_-4px_20px_rgba(28,25,23,0.08)] flex flex-col gap-gutter-sm">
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

          <Button
            type="button"
            disabled={foods.length === 0 || loadingModal}
            onClick={handleCalculate}
            className="w-full"
          >
            <span>Calcular hierro absorbible</span>
          </Button>
        </Card>
      </div>
    </div>

    <BottomNav />
    </>
  );
}
