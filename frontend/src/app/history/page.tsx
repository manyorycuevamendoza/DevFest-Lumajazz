"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAppState } from "@/lib/store";
import { formatMealShortSummary, formatTime12h } from "@/lib/constants";
import { BottomNav } from "@/components/layout/BottomNav";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PERIOD_TABS = ["Hoy", "Semana", "Mes"] as const;

const WEEKLY_BARS = [
  {
    day: "L",
    heightClass: "h-[52px]",
    colorClass: "bg-light-optimal-bar",
    active: false,
  },
  {
    day: "M",
    heightClass: "h-[64px]",
    colorClass: "bg-light-optimal-bar",
    active: false,
  },
  {
    day: "M",
    heightClass: "h-[36px]",
    colorClass: "bg-light-secondary-accent",
    active: false,
  },
  {
    day: "J",
    heightClass: "h-[60px]",
    colorClass: "bg-light-optimal-bar",
    active: false,
  },
  {
    day: "V",
    heightClass: "h-[56px]",
    colorClass: "bg-light-optimal-bar",
    active: false,
  },
  {
    day: "S",
    heightClass: "h-[68px]",
    colorClass: "bg-light-optimal-bar",
    active: true,
  },
  {
    day: "D",
    heightClass: "h-[24px]",
    colorClass: "bg-light-outline-variant",
    active: false,
  },
];

export default function HistoryPage() {
  const {
    activeChildMeals,
    activeChildConflicts,
    dailyGoalMg,
    dailyAbsorbableMg,
    removeMealForActiveChild,
  } = useAppState();

  const [period, setPeriod] = useState<(typeof PERIOD_TABS)[number]>("Hoy");

  const conflictingIds = new Set(
    activeChildConflicts.flatMap((c) => c.conflictingMealIds)
  );
  const avgDailyNum =
    activeChildMeals.length > 0 ? (12.1 + dailyAbsorbableMg) / 7 : 0;
  const avgDaily = avgDailyNum.toFixed(1);
  const aboveGoal = avgDailyNum >= dailyGoalMg;

  return (
    <>
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col">
      {/* Cabecera despejada en 2 líneas: título arriba, Tabs a ancho completo abajo */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-5 py-4 flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Historial
        </h1>

        <Tabs
          value={period}
          onValueChange={(v) => setPeriod(v as (typeof PERIOD_TABS)[number])}
        >
          <TabsList className="grid grid-cols-3 w-full" aria-label="Periodo">
            {PERIOD_TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab} className="min-h-[36px]">
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 pt-4 pb-[108px] flex flex-col gap-4 animate-enter">
        {/* Consistencia Semanal */}
        <Card
          aria-labelledby="consistencia-titulo"
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="consistencia-titulo"
              className="font-title text-title-md text-light-on-surface"
            >
              Consistencia semanal
            </h2>
            <Badge variant="optimal" className="tabular-nums">
              82% en meta
            </Badge>
          </div>

          <div
            className="grid grid-cols-7 gap-gutter-sm items-end h-[88px] pt-gutter-sm"
            aria-label="Barras diarias de lunes a domingo"
          >
            {WEEKLY_BARS.map((bar, idx) => (
              <div
                key={`${bar.day}_${idx}`}
                className="flex flex-col items-center gap-gutter-xs h-full justify-end"
              >
                <div
                  className={`w-full max-w-[20px] ${bar.heightClass} rounded-full ${bar.colorClass} bar-animate`}
                />
                <span
                  className={`font-label text-label-sm ${
                    bar.active ? "text-light-primary" : "text-light-outline"
                  }`}
                >
                  {bar.day}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Dos tarjetas KPI */}
        <section
          className="grid grid-cols-2 gap-gutter-md items-stretch"
          aria-label="Indicadores clave"
        >
          <Card className="h-full p-gutter-lg flex flex-col justify-between gap-gutter-xs">
            <span className="font-label text-label-sm text-light-outline">
              Promedio diario
            </span>
            <span className="font-display text-headline-md text-light-on-surface tabular-nums">
              {avgDaily} mg
            </span>
            <span
              className={`font-body text-label-sm ${
                aboveGoal ? "text-light-optimal" : "text-light-secondary"
              }`}
            >
              {aboveGoal ? "Por encima" : "Por debajo"} de {dailyGoalMg.toFixed(1)}{" "}
              mg
            </span>
          </Card>

          <Card className="h-full p-gutter-lg flex flex-col justify-between gap-gutter-xs">
            <span className="font-label text-label-sm text-light-outline">
              Conflictos evitados
            </span>
            <span className="font-display text-headline-md text-light-on-surface tabular-nums">
              5
            </span>
            <span className="font-body text-label-sm text-light-outline">
              En los últimos 7 días
            </span>
          </Card>
        </section>

        {/* Tendencia de Absorción */}
        <Card
          aria-labelledby="tendencia-titulo"
          className="p-gutter-lg flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="tendencia-titulo"
              className="font-title text-title-md text-light-on-surface"
            >
              Tendencia de absorción
            </h2>
            <Badge variant="optimal" className="tabular-nums">
              +35%
            </Badge>
          </div>

          <svg
            className="w-full h-[72px]"
            viewBox="0 0 320 72"
            fill="none"
            role="img"
            aria-label="Tendencia ascendente de absorción de hierro"
          >
            <path
              d="M8 58 L62 50 L116 54 L170 36 L224 28 L278 16 L312 12"
              stroke="#2E7D32"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="312" cy="12" r="5" fill="#2E7D32" />
          </svg>
        </Card>

        {/* Lista Cronológica de Comidas */}
        <section
          className="flex flex-col gap-gutter-md"
          aria-label="Comidas del día"
        >
          <h2 className="font-title text-title-md text-light-on-surface">
            Comidas registradas
          </h2>

          {activeChildMeals.length === 0 ? (
            <Card className="p-gutter-lg text-center">
              <p className="font-body text-body-md text-light-outline">
                No hay comidas registradas para este perfil.
              </p>
            </Card>
          ) : (
            [...activeChildMeals]
              .sort((a, b) => b.meal_time.localeCompare(a.meal_time))
              .map((meal) => {
                const isConflict = conflictingIds.has(meal.meal_id);
                const firstFood = meal.foods[0] || {
                  name: meal.meal_type,
                  category: "otro",
                };
                const title =
                  meal.display_title || formatMealShortSummary(meal.foods);

                return (
                  <Card
                    key={meal.meal_id}
                    className={`p-gutter-md flex flex-col gap-gutter-sm ${
                      isConflict
                        ? "border-light-error-border"
                        : "border-light-outline-variant"
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md">
                      <FoodAvatar
                        src={meal.photoUrl}
                        foodName={firstFood.name}
                        foodId={firstFood.food_id}
                        category={firstFood.category}
                        size="md"
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <span className="font-mono text-label-sm text-light-outline tabular-nums">
                            {formatTime12h(meal.meal_time)}
                          </span>
                          <Badge
                            variant={isConflict ? "error" : "optimal"}
                            className={
                              isConflict
                                ? "px-gutter-sm py-gutter-xs"
                                : "px-gutter-sm py-gutter-xs"
                            }
                          >
                            {isConflict ? "Conflicto" : "Óptimo"}
                          </Badge>
                        </div>

                        <h3 className="font-title text-title-md text-light-on-surface truncate">
                          {title}
                        </h3>
                        <span
                          className={`font-body text-label-sm tabular-nums ${
                            isConflict ? "text-light-error" : "text-light-optimal"
                          }`}
                        >
                          {meal.analysis.iron_absorbable_mg.toFixed(1)} mg
                          absorbible
                        </span>
                      </div>
                    </div>

                    <Separator className="-mb-1" />

                    <footer className="flex items-center justify-end gap-gutter-xs">
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        className="text-light-on-surface-variant hover:text-light-on-surface"
                      >
                        <Link
                          href={`/detail?id=${encodeURIComponent(meal.meal_id)}`}
                          aria-label="Ver detalle"
                          title="Ver detalle"
                        >
                          <MaterialIcon
                            name="visibility"
                            className="text-[20px]"
                          />
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="destructiveGhost"
                        size="icon"
                        aria-label="Eliminar comida"
                        title="Eliminar"
                        onClick={() => void removeMealForActiveChild(meal.meal_id)}
                      >
                        <MaterialIcon name="delete" className="text-[20px]" />
                      </Button>
                    </footer>
                  </Card>
                );
              })
          )}
        </section>
      </main>
    </div>

    <BottomNav />
    </>
  );
}
