"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppState } from "@/lib/store";
import {
  DEFAULT_PLATE_HERO_IMAGE,
  formatTime12h,
  getFoodUnitAndQty,
  lookupCatalogFood,
  normalizeFoodKey,
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function MealDetailContent() {
  const searchParams = useSearchParams();
  const mealId = searchParams.get("id");
  const { activeChildMeals, activeChildConflicts } = useAppState();

  const meal =
    (mealId ? activeChildMeals.find((m) => m.meal_id === mealId) : null) ||
    activeChildMeals[0];

  if (!meal) {
    return (
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col animate-enter">
        <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-5 py-3 flex items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="-ml-2 hover:bg-light-surface-container-lowest"
          >
            <Link href="/history" aria-label="Volver al historial">
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </Link>
          </Button>
          <h1 className="font-headline text-title-lg text-light-on-surface">
            Detalle de comida
          </h1>
        </header>
        <main className="flex-1 px-5 py-8 flex flex-col items-center justify-center text-center gap-4">
          <p className="font-body text-body-md text-light-outline">
            No encontramos esta comida en el historial.
          </p>
          <Button asChild>
            <Link href="/history">Volver al historial</Link>
          </Button>
        </main>
      </div>
    );
  }

  const conflictingIds = new Set(
    activeChildConflicts.flatMap((c) => c.conflictingMealIds)
  );
  const isConflict =
    conflictingIds.has(meal.meal_id) || meal.analysis.inhibitors.length > 0;
  const absorptionPct = Math.round((meal.analysis.absorption_rate || 0) * 100);
  const primaryEnhancer = meal.analysis.enhancers[0];
  const primaryRecommendation =
    meal.analysis.recommendations[0] ||
    "Buena elección para sumar hierro absorbible durante el día.";

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col animate-enter">
      {/* Cabecera: Botón volver + título Detalle de comida + Badge */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="-ml-2 hover:bg-light-surface-container-lowest shrink-0"
          >
            <Link href="/history" aria-label="Volver al historial">
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </Link>
          </Button>
          <h1 className="font-headline text-title-lg text-light-on-surface">
            Detalle de comida
          </h1>
        </div>

        <Badge
          variant={isConflict ? "error" : "optimal"}
          className="px-3 py-1 shrink-0"
        >
          {isConflict ? "Conflicto" : "Óptimo"}
        </Badge>
      </header>

      {/* Main Content (solo lectura, sin barra inferior, sin botones de editar/eliminar) */}
      <main className="flex-1 px-5 py-5 flex flex-col gap-4">
        {/* Foto y contexto */}
        <section
          className="flex flex-col gap-3"
          aria-label="Foto y horario de la comida"
        >
          <FoodAvatar
            src={meal.photoUrl || DEFAULT_PLATE_HERO_IMAGE}
            foodName={meal.foods.map((f) => f.name).join(" con ")}
            foodId={meal.foods[0]?.food_id}
            category={meal.foods[0]?.category}
            size="hero"
            className="border border-light-outline-variant shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
          />

          <div className="flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-1.5 text-light-on-surface-variant">
              <MaterialIcon name="schedule" className="text-[18px]" />
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatTime12h(meal.meal_time)}
              </span>
            </div>
            <Badge variant="outline" className="gap-1.5">
              <span className="text-light-on-surface-variant">Puntaje</span>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  isConflict ? "text-light-error" : "text-light-optimal"
                }`}
              >
                {meal.score}/100
              </span>
            </Badge>
          </div>
        </section>

        {/* Resumen de absorción (Card de 3 columnas) */}
        <Card aria-label="Resumen de absorción" className="p-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Hierro total
              </span>
              <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                {meal.analysis.iron_total_mg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-1 border-x border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Absorbible
              </span>
              <span className="font-mono text-title-md text-light-primary tabular-nums">
                {meal.analysis.iron_absorbable_mg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Absorción
              </span>
              <span className="font-mono text-title-md text-light-optimal tabular-nums">
                {absorptionPct}%
              </span>
            </div>
          </div>
        </Card>

        {/* Alimentos del plato */}
        <Card
          aria-labelledby="alimentos-titulo"
          className="p-5 flex flex-col gap-3"
        >
          <h2
            id="alimentos-titulo"
            className="font-title text-title-md text-light-on-surface"
          >
            Alimentos del plato
          </h2>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {meal.foods.map((food, idx) => {
              const { qty, unit } = getFoodUnitAndQty(food);
              const meta = lookupCatalogFood(food);
              const isVitC = meta?.role === "vitamina_c";
              const isInhibitor =
                meta?.role === "lacteo" || food.category === "lacteo";
              const isHemo = meta?.iron_type === "hemo";
              const sourceMatch = meal.analysis.iron_sources.find(
                (s) =>
                  normalizeFoodKey(s.food) === normalizeFoodKey(food.name) ||
                  normalizeFoodKey(s.food) ===
                    normalizeFoodKey(meta?.name || "")
              );
              const totalIron = (
                sourceMatch?.iron_mg ??
                ((meta?.iron_mg_100g ?? 0.4) * qty) / 100
              ).toFixed(1);

              return (
                <div
                  key={`${food.name}_${idx}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {food.name} ({qty}
                      {unit})
                    </span>
                    <span
                      className={`font-label text-label-sm ${
                        isVitC
                          ? "text-light-optimal"
                          : isInhibitor
                          ? "text-light-error"
                          : isHemo
                          ? "text-light-primary"
                          : "text-light-secondary"
                      }`}
                    >
                      {isVitC
                        ? "Potenciador Vitamina C"
                        : isInhibitor
                        ? "Inhibidor (Calcio)"
                        : isHemo
                        ? "Hemo"
                        : "No hemo"}
                    </span>
                  </div>

                  {isVitC ? (
                    <Badge variant="optimal" className="px-2.5 py-0.5 shrink-0">
                      Activo
                    </Badge>
                  ) : isInhibitor ? (
                    <Badge variant="error" className="px-2.5 py-0.5 shrink-0">
                      Reduce
                    </Badge>
                  ) : (
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                      {totalIron} mg
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Biodisponibilidad y recomendación */}
        {primaryEnhancer ? (
          <Card
            aria-labelledby="biodisponibilidad-titulo"
            className="bg-light-card-potenciador p-5 border-light-optimal/25 shadow-none flex flex-col gap-2.5"
          >
            <h2 id="biodisponibilidad-titulo" className="sr-only">
              Biodisponibilidad y recomendación
            </h2>
            <Badge variant="optimal" className="gap-1.5 self-start px-3 py-1">
              <MaterialIcon
                name="check_circle"
                filled
                className="text-[16px]"
              />
              <span>
                Potenciador: {primaryEnhancer.source} — {primaryEnhancer.effect}
              </span>
            </Badge>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {primaryRecommendation}
            </p>
          </Card>
        ) : (
          <Card
            aria-labelledby="biodisponibilidad-titulo"
            className={`p-5 shadow-none flex flex-col gap-2.5 ${
              isConflict
                ? "bg-light-error-container border-light-error-border"
                : "bg-light-card-hemo border-light-outline-variant"
            }`}
          >
            <h2 id="biodisponibilidad-titulo" className="sr-only">
              Biodisponibilidad y recomendación
            </h2>
            <Badge
              variant={isConflict ? "outline" : "primaryTint"}
              className={`gap-1.5 self-start px-3 py-1 ${
                isConflict
                  ? "border-none text-light-on-error-container"
                  : ""
              }`}
            >
              <MaterialIcon
                name={isConflict ? "schedule" : "lightbulb"}
                filled
                className="text-[16px]"
              />
              <span>
                {isConflict
                  ? "Separar al menos 3 horas de comidas con hierro"
                  : "Sugerencia práctica"}
              </span>
            </Badge>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {primaryRecommendation}
            </p>
          </Card>
        )}
      </main>
    </div>
  );
}

export default function DetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex items-center justify-center">
          <p className="font-body text-body-md text-light-outline">
            Cargando detalle de comida...
          </p>
        </div>
      }
    >
      <MealDetailContent />
    </Suspense>
  );
}
