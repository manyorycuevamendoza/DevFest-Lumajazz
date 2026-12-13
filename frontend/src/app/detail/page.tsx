"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppState } from "@/lib/store";
import {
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

type FoodKind = "hemo" | "noHemo" | "vitC" | "inhibitor";

const FOOD_STYLES: Record<FoodKind, { label: string; card: string; chip: string; text: string }> = {
  hemo: {
    label: "Hierro hemo",
    card: "bg-light-card-hemo border-light-error-border",
    chip: "bg-light-primary",
    text: "text-light-primary",
  },
  noHemo: {
    label: "Hierro vegetal",
    card: "bg-light-card-no-hemo border-light-secondary/25",
    chip: "bg-light-secondary",
    text: "text-light-secondary",
  },
  vitC: {
    label: "Vitamina C",
    card: "bg-light-card-potenciador border-light-optimal/25",
    chip: "bg-light-optimal",
    text: "text-light-optimal",
  },
  inhibitor: {
    label: "Calcio",
    card: "bg-light-error-container border-light-error-border",
    chip: "bg-light-error",
    text: "text-light-error",
  },
};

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

  const coveragePct = Math.round(meal.analysis.daily_coverage_pct || 0);

  const foodRows = meal.foods.map((food) => {
    const { qty, unit } = getFoodUnitAndQty(food);
    const meta = lookupCatalogFood(food);
    const sourceMatch = meal.analysis.iron_sources.find(
      (s) =>
        normalizeFoodKey(s.food) === normalizeFoodKey(food.name) ||
        normalizeFoodKey(s.food) === normalizeFoodKey(meta?.name || "")
    );
    const kind: FoodKind =
      meta?.role === "vitamina_c"
        ? "vitC"
        : meta?.role === "lacteo" || food.category === "lacteo"
        ? "inhibitor"
        : meta?.iron_type === "hemo"
        ? "hemo"
        : "noHemo";
    const iron = sourceMatch?.iron_mg ?? ((meta?.iron_mg_100g ?? 0.4) * qty) / 100;
    return { food, qty, unit, iron, kind };
  });
  const ironRows = foodRows.filter((r) => r.kind === "hemo" || r.kind === "noHemo");
  const ironSum = ironRows.reduce((sum, r) => sum + r.iron, 0);
  const topIron = Math.max(0, ...ironRows.map((r) => r.iron));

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
        {/* Foto con horario y puntaje encima */}
        <section className="relative" aria-label="Foto y horario de la comida">
          <FoodAvatar
            src={meal.photoUrl}
            foodName={meal.foods.map((f) => f.name).join(" con ")}
            foodId={meal.foods[0]?.food_id}
            category={meal.foods[0]?.category}
            size="hero"
            className="rounded-xl shadow-[0_10px_28px_rgba(28,25,23,0.14)]"
          />
          <span className="absolute left-3 bottom-3 flex items-center gap-1.5 rounded-full bg-light-surface-container-lowest/95 px-3 py-1.5 shadow-md">
            <MaterialIcon name="schedule" className="text-[18px] text-light-primary" />
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {formatTime12h(meal.meal_time)}
            </span>
          </span>
          <span
            className={`absolute right-3 bottom-3 flex items-baseline gap-1 rounded-full px-3 py-1.5 shadow-md text-light-on-primary ${
              isConflict ? "bg-light-error" : "bg-light-optimal"
            }`}
          >
            <span className="font-label text-label-sm">Puntaje</span>
            <span className="font-mono text-title-md tabular-nums">{meal.score}</span>
          </span>
        </section>

        {/* Hierro aprovechado: el dato protagonista */}
        <section
          aria-label="Resumen de absorción"
          className="rounded-xl bg-gradient-to-br from-light-primary to-light-primary-container p-5 text-light-on-primary shadow-[0_12px_28px_rgba(200,30,30,0.32)] flex flex-col gap-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-white/80">
                Hierro que aprovecha
              </span>
              <span className="font-display text-display-lg tabular-nums">
                {meal.analysis.iron_absorbable_mg.toFixed(1)} mg
              </span>
            </div>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15">
              <MaterialIcon name="favorite" filled className="text-[26px]" />
            </span>
          </div>

          {coveragePct > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="h-2.5 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${Math.min(coveragePct, 100)}%` }}
                />
              </div>
              <span className="font-label text-label-md">
                {coveragePct >= 100
                  ? "¡Cubre la meta de hierro del día!"
                  : `${coveragePct}% de la meta del día`}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md bg-white/15 px-3 py-2 flex flex-col">
              <span className="font-label text-label-sm text-white/80">Hierro total</span>
              <span className="font-mono text-title-md tabular-nums">
                {meal.analysis.iron_total_mg.toFixed(1)} mg
              </span>
            </div>
            <div className="rounded-md bg-white/15 px-3 py-2 flex flex-col">
              <span className="font-label text-label-sm text-white/80">Absorción</span>
              <span className="font-mono text-title-md tabular-nums">{absorptionPct}%</span>
            </div>
          </div>
        </section>

        {/* Alimentos del plato */}
        <section aria-labelledby="alimentos-titulo" className="flex flex-col gap-2.5">
          <h2
            id="alimentos-titulo"
            className="font-title text-title-md text-light-on-surface"
          >
            Alimentos del plato
          </h2>

          <ul className="flex flex-col gap-2.5">
            {foodRows.map(({ food, qty, unit, iron, kind }, idx) => {
              const style = FOOD_STYLES[kind];
              const chipLabel = lookupCatalogFood(food)?.has_tannins ? "Taninos" : style.label;
              const isTop = iron > 0 && iron === topIron && foodRows.length > 1;
              const showsIron = kind === "hemo" || kind === "noHemo";

              return (
                <li
                  key={`${food.name}_${idx}`}
                  className={`rounded-lg border p-3 flex flex-col gap-2.5 ${style.card} ${
                    isTop ? "ring-2 ring-light-primary shadow-md" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FoodAvatar
                      foodName={food.name}
                      foodId={food.food_id}
                      category={food.category}
                      size="md"
                      className="ring-2 ring-white"
                    />
                    <div className="flex flex-1 flex-col gap-1 min-w-0">
                      <span className="font-title text-title-md text-light-on-surface leading-tight">
                        {food.name}
                      </span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 font-label text-label-sm text-light-on-primary ${style.chip}`}
                        >
                          {chipLabel}
                        </span>
                        <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          {qty} {unit}
                        </span>
                      </span>
                    </div>
                    {showsIron ? (
                      <span className="flex flex-col items-end shrink-0">
                        <span className={`font-mono text-title-lg tabular-nums ${style.text}`}>
                          {iron.toFixed(1)}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          mg hierro
                        </span>
                      </span>
                    ) : (
                      <span className={`font-label text-label-md shrink-0 ${style.text}`}>
                        {kind === "vitC" ? "Ayuda" : "Frena"}
                      </span>
                    )}
                  </div>

                  {showsIron && ironSum > 0 && (
                    <div className="h-1.5 rounded-full bg-white overflow-hidden" aria-hidden="true">
                      <div
                        className={`h-full rounded-full ${style.chip}`}
                        style={{ width: `${Math.max((iron / ironSum) * 100, 3)}%` }}
                      />
                    </div>
                  )}
                  {isTop && (
                    <span className="flex items-center gap-1 font-label text-label-sm text-light-primary">
                      <MaterialIcon name="star" filled className="text-[16px]" />
                      El que más hierro aporta
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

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
