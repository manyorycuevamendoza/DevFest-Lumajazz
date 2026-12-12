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
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";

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
          <Link
            href="/history"
            aria-label="Volver al historial"
            className="inline-flex items-center justify-center w-[44px] h-[44px] -ml-2 rounded-full text-light-on-surface hover:bg-light-surface-container-lowest"
          >
            <MaterialIcon name="arrow_back" className="text-[22px]" />
          </Link>
          <h1 className="font-headline text-title-lg text-light-on-surface">
            Detalle de comida
          </h1>
        </header>
        <main className="flex-1 px-5 py-8 flex flex-col items-center justify-center text-center gap-4">
          <p className="font-body text-body-md text-light-outline">
            No encontramos esta comida en el historial.
          </p>
          <Link
            href="/history"
            className="px-6 min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center"
          >
            Volver al historial
          </Link>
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
          <Link
            href="/history"
            aria-label="Volver al historial"
            className="inline-flex items-center justify-center w-[44px] h-[44px] -ml-2 rounded-full text-light-on-surface hover:bg-light-surface-container-lowest active:scale-95 transition-transform duration-state-change shrink-0"
          >
            <MaterialIcon name="arrow_back" className="text-[22px]" />
          </Link>
          <h1 className="font-headline text-title-lg text-light-on-surface">
            Detalle de comida
          </h1>
        </div>

        <span
          className={`px-3 py-1 rounded-full font-label text-label-sm shrink-0 ${
            isConflict
              ? "bg-light-error-container text-light-on-error-container"
              : "bg-light-optimal-tint text-light-on-optimal-tint"
          }`}
        >
          {isConflict ? "Conflicto" : "Óptimo"}
        </span>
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
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Puntaje
              </span>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  isConflict ? "text-light-error" : "text-light-optimal"
                }`}
              >
                {meal.score}/100
              </span>
            </div>
          </div>
        </section>

        {/* Resumen de absorción (Card de 3 columnas) */}
        <section
          aria-label="Resumen de absorción"
          className="bg-light-surface-container-lowest rounded-lg p-4 shadow-[0_4px_16px_rgba(28,25,23,0.05)] border border-light-outline-variant"
        >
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
        </section>

        {/* Alimentos del plato */}
        <section
          aria-labelledby="alimentos-titulo"
          className="bg-light-surface-container-lowest rounded-lg p-5 shadow-[0_4px_16px_rgba(28,25,23,0.05)] border border-light-outline-variant flex flex-col gap-3"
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
              const totalIron = (
                ((meta?.iron_mg_100g ?? 0.4) * qty) /
                100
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
                    <span className="px-2.5 py-0.5 rounded-full bg-light-optimal-tint text-light-on-optimal-tint font-label text-label-sm shrink-0">
                      Activo
                    </span>
                  ) : isInhibitor ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm shrink-0">
                      Reduce
                    </span>
                  ) : (
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                      {totalIron} mg
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Biodisponibilidad y recomendación */}
        {primaryEnhancer ? (
          <section
            aria-labelledby="biodisponibilidad-titulo"
            className="bg-light-card-potenciador rounded-lg p-5 border border-light-optimal/25 flex flex-col gap-2.5"
          >
            <h2 id="biodisponibilidad-titulo" className="sr-only">
              Biodisponibilidad y recomendación
            </h2>
            <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-light-optimal-tint text-light-on-optimal-tint">
              <MaterialIcon
                name="check_circle"
                filled
                className="text-[16px]"
              />
              <span className="font-label text-label-sm">
                Potenciador: {primaryEnhancer.source} — {primaryEnhancer.effect}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {primaryRecommendation}
            </p>
          </section>
        ) : (
          <section
            aria-labelledby="biodisponibilidad-titulo"
            className={`rounded-lg p-5 border flex flex-col gap-2.5 ${
              isConflict
                ? "bg-light-error-container border-light-error-border"
                : "bg-light-card-hemo border-light-outline-variant"
            }`}
          >
            <h2 id="biodisponibilidad-titulo" className="sr-only">
              Biodisponibilidad y recomendación
            </h2>
            <div
              className={`inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full ${
                isConflict
                  ? "bg-light-surface-container-lowest text-light-on-error-container"
                  : "bg-light-primary-tint text-light-on-primary-tint"
              }`}
            >
              <MaterialIcon
                name={isConflict ? "schedule" : "lightbulb"}
                filled
                className="text-[16px]"
              />
              <span className="font-label text-label-sm">
                {isConflict
                  ? "Separar al menos 3 horas de comidas con hierro"
                  : "Sugerencia práctica"}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {primaryRecommendation}
            </p>
          </section>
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
