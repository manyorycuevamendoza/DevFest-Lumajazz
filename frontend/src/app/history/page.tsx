"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAppState } from "@/lib/store";
import { detectChildMealConflicts, type MealRecord } from "@/lib/api";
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
const WEEK_LETTERS = ["L", "M", "M", "J", "V", "S", "D"];

const toDateKey = (date: Date) => date.toLocaleDateString("en-CA");

/** Fechas de lunes a domingo de la semana actual. */
function currentWeek(today: Date): string[] {
  const offset = (today.getDay() + 6) % 7;
  return WEEK_LETTERS.map((_, i) =>
    toDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset + i))
  );
}

function groupByDay(meals: MealRecord[], todayKey: string): Map<string, MealRecord[]> {
  const days = new Map<string, MealRecord[]>();
  for (const meal of meals) {
    const key = meal.meal_date || todayKey;
    days.set(key, [...(days.get(key) || []), meal]);
  }
  return days;
}

const sumAbsorbable = (meals: MealRecord[]) =>
  meals.reduce((sum, m) => sum + Number(m.analysis?.iron_absorbable_mg || 0), 0);

export default function HistoryPage() {
  const { activeChild, activeChildMeals, dailyGoalMg, removeMealForActiveChild } =
    useAppState();

  const [period, setPeriod] = useState<(typeof PERIOD_TABS)[number]>("Hoy");

  // Todo sale de las comidas registradas: sin registros no hay estadísticas
  const today = new Date();
  const todayKey = toDateKey(today);
  const week = currentWeek(today);
  const days = groupByDay(activeChildMeals, todayKey);
  const hasHistory = activeChildMeals.length > 0;

  const inPeriod = (key: string) =>
    period === "Hoy"
      ? key === todayKey
      : period === "Semana"
      ? week.includes(key)
      : key.slice(0, 7) === todayKey.slice(0, 7);

  const periodDays = Array.from(days.keys()).filter(inPeriod).sort();
  const periodMeals = periodDays
    .slice()
    .reverse()
    .flatMap((key) =>
      [...(days.get(key) || [])].sort((a, b) => b.meal_time.localeCompare(a.meal_time))
    );
  const conflicts = periodDays.flatMap((key) =>
    detectChildMealConflicts(days.get(key) || [])
  );
  const conflictingIds = new Set(conflicts.flatMap((c) => c.conflictingMealIds));

  const average = periodDays.length
    ? sumAbsorbable(periodMeals) / periodDays.length
    : 0;
  const aboveGoal = average >= dailyGoalMg;

  const weekBars = week.map((key, i) => {
    const meals = days.get(key);
    const mg = meals ? sumAbsorbable(meals) : 0;
    return { key, letter: WEEK_LETTERS[i], mg, recorded: Boolean(meals) };
  });
  const recordedDays = weekBars.filter((b) => b.recorded).length;
  const daysOnGoal = weekBars.filter((b) => b.recorded && b.mg >= dailyGoalMg).length;

  const trend = Array.from(days.keys())
    .sort()
    .slice(-7)
    .map((key) => ({ key, mg: sumAbsorbable(days.get(key) || []) }));
  const trendMax = Math.max(dailyGoalMg, ...trend.map((p) => p.mg));
  const trendPoints = trend.map((p, i) => ({
    x: 8 + (i * 304) / Math.max(trend.length - 1, 1),
    y: 64 - (p.mg / trendMax) * 52,
  }));
  const shortDate = (key: string) => `${key.slice(8, 10)}/${key.slice(5, 7)}`;

  return (
    <>
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col">
      {/* Cabecera despejada en 2 líneas: título arriba, Tabs a ancho completo abajo */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-5 py-4 flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Historial
        </h1>

        {hasHistory && (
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
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 pt-4 pb-[108px] flex flex-col gap-4 animate-enter">
        {!hasHistory ? (
          <Card className="p-gutter-xl flex flex-col items-center gap-gutter-md text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-light-primary-tint text-light-primary">
              <MaterialIcon name="restaurant" className="text-[28px]" />
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">
              Aún no hay historial
            </h2>
            <p className="font-body text-body-md text-light-outline text-pretty">
              Registra la primera comida{activeChild.firstName ? ` de ${activeChild.firstName}` : ""} y
              aquí verás su progreso.
            </p>
            <Button asChild className="w-full">
              <Link href="/capture">Registrar comida</Link>
            </Button>
          </Card>
        ) : (
          <>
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
                  Esta semana
                </h2>
                {recordedDays > 0 && (
                  <Badge variant="optimal" className="tabular-nums">
                    {daysOnGoal} de {recordedDays} {recordedDays === 1 ? "día" : "días"} en meta
                  </Badge>
                )}
              </div>

              <div
                className="grid grid-cols-7 gap-gutter-sm items-end h-[96px] pt-gutter-sm"
                aria-label="Barras diarias de lunes a domingo"
              >
                {weekBars.map((bar) => (
                  <div
                    key={bar.key}
                    className="flex flex-col items-center gap-gutter-xs h-full justify-end"
                  >
                    <div
                      title={`${bar.mg.toFixed(1)} mg`}
                      className={`w-full max-w-[20px] rounded-full bar-animate ${
                        !bar.recorded
                          ? "bg-light-outline-variant"
                          : bar.mg >= dailyGoalMg
                          ? "bg-light-optimal-bar"
                          : "bg-light-secondary-accent"
                      }`}
                      style={{
                        height: bar.recorded
                          ? 12 + Math.min(bar.mg / dailyGoalMg, 1) * 56
                          : 8,
                      }}
                    />
                    <span
                      className={`font-label text-label-sm ${
                        bar.key === todayKey ? "text-light-primary" : "text-light-outline"
                      }`}
                    >
                      {bar.letter}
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
                  {period === "Hoy" ? "Hierro de hoy" : "Promedio diario"}
                </span>
                <span className="font-display text-headline-md text-light-on-surface tabular-nums">
                  {average.toFixed(1)} mg
                </span>
                <span
                  className={`font-body text-label-sm ${
                    aboveGoal ? "text-light-optimal" : "text-light-secondary"
                  }`}
                >
                  {aboveGoal ? "Cumple la meta de" : "Por debajo de"} {dailyGoalMg.toFixed(1)} mg
                </span>
              </Card>

              <Card className="h-full p-gutter-lg flex flex-col justify-between gap-gutter-xs">
                <span className="font-label text-label-sm text-light-outline">
                  Conflictos
                </span>
                <span className="font-display text-headline-md text-light-on-surface tabular-nums">
                  {conflicts.length}
                </span>
                <span className="font-body text-label-sm text-light-outline">
                  {period === "Hoy" ? "Hoy" : period === "Semana" ? "Esta semana" : "Este mes"}
                </span>
              </Card>
            </section>

            {/* Tendencia de Absorción: necesita al menos dos días con registros */}
            {trend.length > 1 && (
              <Card
                aria-labelledby="tendencia-titulo"
                className="p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <h2
                  id="tendencia-titulo"
                  className="font-title text-title-md text-light-on-surface"
                >
                  Tendencia de absorción
                </h2>

                <svg
                  className="w-full h-[72px]"
                  viewBox="0 0 320 72"
                  fill="none"
                  role="img"
                  aria-label="Hierro absorbible por día"
                >
                  <path
                    d={trendPoints.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ")}
                    stroke="#2E7D32"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {trendPoints.map((p) => (
                    <circle key={p.x} cx={p.x} cy={p.y} r="4" fill="#2E7D32" />
                  ))}
                </svg>
                <div className="flex justify-between font-mono text-label-sm text-light-outline tabular-nums">
                  <span>{shortDate(trend[0].key)}</span>
                  <span>{shortDate(trend[trend.length - 1].key)}</span>
                </div>
              </Card>
            )}

            {/* Lista Cronológica de Comidas */}
            <section
              className="flex flex-col gap-gutter-md"
              aria-label="Comidas registradas"
            >
              <h2 className="font-title text-title-md text-light-on-surface">
                Comidas registradas
              </h2>

              {periodMeals.length === 0 ? (
                <Card className="p-gutter-lg text-center">
                  <p className="font-body text-body-md text-light-outline">
                    No hay comidas registradas en este periodo.
                  </p>
                </Card>
              ) : (
                periodMeals.map((meal) => {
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
                                {period !== "Hoy" && `${shortDate(meal.meal_date || todayKey)} · `}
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
          </>
        )}
      </main>
    </div>

    <BottomNav />
    </>
  );
}
