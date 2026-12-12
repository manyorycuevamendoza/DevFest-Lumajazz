"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAppState } from "@/lib/store";
import {
  DEFAULT_PLATE_HERO_IMAGE,
  formatTime12h,
  getFoodUnitAndQty,
  lookupCatalogFood,
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function MealDetailContent() {
  const searchParams = useSearchParams();
  const mealId = searchParams.get("id");
  const { activeChildMeals, activeChildConflicts } = useAppState();

  const meal =
    (mealId ? activeChildMeals.find((m) => m.meal_id === mealId) : null) ||
    activeChildMeals[0];

  if (!meal) {
    return (
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col animate-enter">
        <header className="sticky top-0 z-20 bg-background border-b border-border px-5 py-3 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="size-[44px] -ml-2 rounded-full"
          >
            <Link href="/history" aria-label="Volver al historial">
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </Link>
          </Button>
          <h1 className="font-headline text-title-lg text-foreground">
            Detalle de comida
          </h1>
        </header>
        <main className="flex-1 px-5 py-8 flex flex-col items-center justify-center text-center gap-4">
          <p className="font-body text-body-md text-light-outline">
            No encontramos esta comida en el historial.
          </p>
          <Button asChild className="px-6 min-h-[48px] rounded-full font-label text-label-lg">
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
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col animate-enter">
      {/* Cabecera */}
      <header className="sticky top-0 z-20 bg-background border-b border-border px-5 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="size-[44px] -ml-2 rounded-full shrink-0"
          >
            <Link href="/history" aria-label="Volver al historial">
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </Link>
          </Button>
          <h1 className="font-headline text-title-lg text-foreground">
            Detalle de comida
          </h1>
        </div>

        <Badge
          variant={isConflict ? "conflict" : "optimal"}
          className="px-3 py-1 rounded-full font-label text-label-sm shrink-0"
        >
          {isConflict ? "Conflicto" : "Óptimo"}
        </Badge>
      </header>

      {/* Main Content (solo lectura) */}
      <main className="flex-1 px-5 py-5 flex flex-col gap-4">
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
            className="border border-border shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
          />

          <div className="flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MaterialIcon name="schedule" className="text-[18px]" />
              <span className="font-mono text-mono-md text-foreground tabular-nums">
                {formatTime12h(meal.meal_time)}
              </span>
            </div>
            <Badge
              variant="outline"
              className="gap-1.5 px-3 py-1 rounded-full bg-card font-label text-label-sm"
            >
              <span className="text-muted-foreground">Puntaje</span>
              <span
                className={cn(
                  "font-mono text-mono-md tabular-nums",
                  isConflict ? "text-destructive" : "text-light-optimal"
                )}
              >
                {meal.score}/100
              </span>
            </Badge>
          </div>
        </section>

        {/* Resumen de absorción */}
        <Card
          aria-label="Resumen de absorción"
          className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
        >
          <CardContent className="p-4 grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-muted-foreground">
                Hierro total
              </span>
              <span className="font-mono text-title-md text-foreground tabular-nums">
                {meal.analysis.iron_total_mg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-1 border-x border-border">
              <span className="font-label text-label-sm text-muted-foreground">
                Absorbible
              </span>
              <span className="font-mono text-title-md text-primary tabular-nums">
                {meal.analysis.iron_absorbable_mg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-muted-foreground">
                Absorción
              </span>
              <span className="font-mono text-title-md text-light-optimal tabular-nums">
                {absorptionPct}%
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Alimentos del plato */}
        <Card
          aria-labelledby="alimentos-titulo"
          className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
        >
          <CardHeader className="p-5 pb-3">
            <CardTitle
              id="alimentos-titulo"
              className="font-title text-title-md text-foreground"
            >
              Alimentos del plato
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 pt-0 flex flex-col divide-y divide-border">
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
                    <span className="font-title text-title-md text-foreground truncate">
                      {food.name} ({qty}
                      {unit})
                    </span>
                    <span
                      className={cn(
                        "font-label text-label-sm",
                        isVitC
                          ? "text-light-optimal"
                          : isInhibitor
                          ? "text-destructive"
                          : isHemo
                          ? "text-primary"
                          : "text-light-secondary"
                      )}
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
                    <Badge
                      variant="optimal"
                      className="px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0"
                    >
                      Activo
                    </Badge>
                  ) : isInhibitor ? (
                    <Badge
                      variant="conflict"
                      className="px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0"
                    >
                      Reduce
                    </Badge>
                  ) : (
                    <span className="font-mono text-mono-md text-foreground tabular-nums shrink-0">
                      {totalIron} mg
                    </span>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Biodisponibilidad y recomendación */}
        {primaryEnhancer ? (
          <Card
            aria-labelledby="biodisponibilidad-titulo"
            className="bg-light-card-potenciador rounded-lg border-light-optimal/25 shadow-none"
          >
            <CardContent className="p-5 flex flex-col gap-2.5">
              <h2 id="biodisponibilidad-titulo" className="sr-only">
                Biodisponibilidad y recomendación
              </h2>
              <Badge
                variant="optimal"
                className="gap-1.5 self-start px-3 py-1 rounded-full font-label text-label-sm"
              >
                <MaterialIcon
                  name="check_circle"
                  filled
                  className="text-[16px]"
                />
                <span>
                  Potenciador: {primaryEnhancer.source} — {primaryEnhancer.effect}
                </span>
              </Badge>
              <p className="font-body text-body-md text-foreground text-pretty">
                {primaryRecommendation}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card
            aria-labelledby="biodisponibilidad-titulo"
            className={cn(
              "rounded-lg shadow-none",
              isConflict
                ? "bg-light-error-container border-light-error-border"
                : "bg-light-card-hemo"
            )}
          >
            <CardContent className="p-5 flex flex-col gap-2.5">
              <h2 id="biodisponibilidad-titulo" className="sr-only">
                Biodisponibilidad y recomendación
              </h2>
              <Badge
                variant={isConflict ? "outline" : "conflict"}
                className={cn(
                  "gap-1.5 self-start px-3 py-1 rounded-full font-label text-label-sm",
                  isConflict && "bg-card border-0 text-light-on-error-container"
                )}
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
              <p className="font-body text-body-md text-foreground text-pretty">
                {primaryRecommendation}
              </p>
            </CardContent>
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
        <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex items-center justify-center">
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
