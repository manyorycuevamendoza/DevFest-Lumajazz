"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { analyzeFoodPhoto, calculateMealIron, type DetectedFoodItem } from "@/lib/api";
import {
  estimateLocalPlateIron,
  getFoodRoleLabel,
  getFoodUnitAndQty,
  normalizeFoodKey,
  STITCH_FOOD_CATALOG,
} from "@/lib/constants";
import { useAppState } from "@/lib/store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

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
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background border-b border-border px-5 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="size-[44px] rounded-full"
        >
          <Link href="/" aria-label="Volver al resumen">
            <MaterialIcon name="arrow_back" className="text-[22px]" />
          </Link>
        </Button>
        <h1 className="font-headline text-title-lg text-foreground">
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
        <Card className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]">
          <CardContent className="p-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-gutter-sm">
              <Button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="min-h-[48px] px-gutter-md rounded-full font-label text-label-md gap-gutter-xs active:scale-95"
              >
                <MaterialIcon name="photo_camera" className="text-[20px]" />
                <span>Tomar foto</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => galleryInputRef.current?.click()}
                className="min-h-[48px] px-gutter-md rounded-full bg-card font-label text-label-md gap-gutter-xs active:scale-95"
              >
                <MaterialIcon
                  name="photo_library"
                  className="text-[20px] text-light-outline"
                />
                <span>Galería</span>
              </Button>
            </div>

            <div className="relative flex items-center">
              <MaterialIcon
                name="search"
                className="text-[20px] text-light-outline absolute left-gutter-md pointer-events-none"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar alimento (ej. sangrecita, quinua)..."
                className="min-h-[44px] pl-10 pr-gutter-md rounded-full bg-background font-body text-body-md"
              />
            </div>

            {searchSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-gutter-xs">
                {searchSuggestions.map((item) => (
                  <button
                    key={item.food_id}
                    type="button"
                    onClick={() => handleAddFromSearch(item.food_id)}
                    className="active:scale-95"
                  >
                    <Badge
                      variant="outline"
                      className="min-h-[36px] px-gutter-md rounded-full bg-light-card-hemo border-light-error-border/60 font-label text-label-sm gap-1"
                    >
                      <MaterialIcon
                        name="add"
                        className="text-[16px] text-primary"
                      />
                      <span>{item.name}</span>
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ESTADO C — Confirmación y Edición */}
        <div className="flex flex-col gap-gutter-md">
          {/* Filtros horizontales con shadcn Tabs */}
          <Tabs
            value={selectedCategory}
            onValueChange={(val) =>
              setSelectedCategory(val as (typeof CATEGORIES)[number])
            }
          >
            <TabsList className="h-auto w-full justify-start bg-transparent p-0 gap-gutter-sm overflow-x-auto pb-gutter-xs">
              {CATEGORIES.map((cat) => (
                <TabsTrigger
                  key={cat}
                  value={cat}
                  className="min-h-[44px] px-gutter-lg rounded-full bg-card text-foreground border border-border font-label text-label-md shrink-0 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary data-[state=active]:shadow-none"
                >
                  {cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Lista editable */}
          <section
            className="flex flex-col gap-gutter-sm"
            aria-label="Alimentos seleccionados"
          >
            {filteredFoods.length === 0 ? (
              <Card className="rounded-lg">
                <CardContent className="p-gutter-lg text-center">
                  <p className="font-body text-body-md text-light-outline">
                    No hay alimentos en esta categoría. Busca arriba o cambia de filtro.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredFoods.map((food) => {
                const actualIndex = foods.indexOf(food);
                const { qty, unit, step } = getFoodUnitAndQty(food);
                const role = getFoodRoleLabel(food);
                const roleColor =
                  role.tone === "primary"
                    ? "text-primary"
                    : role.tone === "optimal"
                    ? "text-light-optimal"
                    : role.tone === "secondary"
                    ? "text-light-secondary"
                    : "text-light-outline";

                return (
                  <Card
                    key={`${food.food_id || food.name}_${actualIndex}`}
                    className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
                  >
                    <CardContent className="p-gutter-md flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <FoodAvatar
                          foodName={food.name}
                          foodId={food.food_id}
                          category={food.category}
                          size="sm"
                        />
                        <div className="flex flex-col min-w-0">
                          <h2 className="font-title text-title-md text-foreground truncate">
                            {food.name}
                          </h2>
                          <span
                            className={cn(
                              "font-label text-label-sm tabular-nums",
                              roleColor
                            )}
                          >
                            {role.label}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => adjustQuantity(actualIndex, -step)}
                          aria-label={`Disminuir ${food.name}`}
                          className="size-[44px] rounded-full bg-background active:scale-95"
                        >
                          <MaterialIcon name="remove" className="text-[18px]" />
                        </Button>

                        <span className="min-w-14 text-center font-mono text-mono-md text-foreground tabular-nums">
                          {qty}
                          {unit}
                        </span>

                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => adjustQuantity(actualIndex, step)}
                          aria-label={`Aumentar ${food.name}`}
                          className="size-[44px] rounded-full bg-background active:scale-95"
                        >
                          <MaterialIcon name="add" className="text-[18px]" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </section>
        </div>
      </main>

      {/* ESTADO B — Dialog Bloqueante shadcn/ui */}
      <Dialog open={loadingModal}>
        <DialogContent
          aria-describedby={undefined}
          className="max-w-[280px] rounded-lg p-gutter-xl flex flex-col items-center gap-gutter-md text-center [&>button]:hidden"
        >
          <div
            className="size-[48px] rounded-full border-4 border-accent border-t-primary animate-spin"
            aria-hidden="true"
          />
          <DialogTitle className="font-title text-title-md text-foreground">
            {loadingText}
          </DialogTitle>
        </DialogContent>
      </Dialog>

      {/* Barra fija inferior (Estado C) */}
      <div className="fixed bottom-[72px] left-1/2 -translate-x-1/2 w-full max-w-[390px] z-20 px-page-margin pb-gutter-sm">
        <Card className="rounded-lg shadow-[0_-4px_20px_rgba(28,25,23,0.08)]">
          <CardContent className="p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label className="flex items-center gap-gutter-xs">
                <MaterialIcon
                  name="schedule"
                  className="text-[16px] text-light-outline"
                />
                <Input
                  type="time"
                  value={mealTime}
                  onChange={(e) => setMealTime(e.target.value)}
                  aria-label="Hora de consumo"
                  className="h-[36px] w-auto px-gutter-sm rounded-md bg-background font-mono text-label-md tabular-nums"
                />
              </label>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {liveEstimate.iron_absorbable_mg.toFixed(1)} mg absorbible
              </span>
            </div>

            <Button
              type="button"
              disabled={foods.length === 0 || loadingModal}
              onClick={() => void handleCalculate()}
              className="w-full min-h-[48px] rounded-full font-label text-label-lg active:scale-95"
            >
              Calcular hierro absorbible
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
