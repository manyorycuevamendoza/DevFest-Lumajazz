"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useAppState } from "@/lib/store";
import { formatTime12h } from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PERIOD_TABS = ["Hoy", "Semana", "Mes"] as const;

const WEEKLY_BARS = [
  { day: "L", heightClass: "h-[52px]", colorClass: "bg-light-optimal-bar", active: false },
  { day: "M", heightClass: "h-[64px]", colorClass: "bg-light-optimal-bar", active: false },
  { day: "M", heightClass: "h-[36px]", colorClass: "bg-light-secondary-accent", active: false },
  { day: "J", heightClass: "h-[60px]", colorClass: "bg-light-optimal-bar", active: false },
  { day: "V", heightClass: "h-[56px]", colorClass: "bg-light-optimal-bar", active: false },
  { day: "S", heightClass: "h-[68px]", colorClass: "bg-light-optimal-bar", active: true },
  { day: "D", heightClass: "h-[24px]", colorClass: "bg-border", active: false },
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
  const avgDaily =
    activeChildMeals.length > 0
      ? Math.max(dailyAbsorbableMg, 2.1).toFixed(1)
      : "0.0";

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col animate-enter">
      {/* Cabecera despejada en 2 líneas: título arriba, Tabs shadcn abajo */}
      <header className="sticky top-0 z-20 bg-background border-b border-border px-5 py-4 flex flex-col gap-3">
        <h1 className="font-headline text-headline-md text-foreground">
          Historial
        </h1>

        <Tabs
          value={period}
          onValueChange={(val) => setPeriod(val as (typeof PERIOD_TABS)[number])}
        >
          <TabsList className="grid grid-cols-3 w-full h-auto p-1 rounded-full bg-secondary border border-border">
            {PERIOD_TABS.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="min-h-[36px] rounded-full font-label text-label-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 pt-4 pb-[108px] flex flex-col gap-4">
        {/* Consistencia Semanal */}
        <Card
          aria-labelledby="consistencia-titulo"
          className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
        >
          <CardContent className="p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="consistencia-titulo"
                className="font-title text-title-md text-foreground"
              >
                Consistencia semanal
              </h2>
              <Badge
                variant="optimal"
                className="px-gutter-md py-gutter-xs rounded-full font-label text-label-sm tabular-nums"
              >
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
                    className={cn(
                      "w-full max-w-[20px] rounded-full bar-animate",
                      bar.heightClass,
                      bar.colorClass
                    )}
                  />
                  <span
                    className={cn(
                      "font-label text-label-sm",
                      bar.active ? "text-primary" : "text-light-outline"
                    )}
                  >
                    {bar.day}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Dos tarjetas KPI */}
        <section
          className="grid grid-cols-2 gap-gutter-md items-stretch"
          aria-label="Indicadores clave"
        >
          <Card className="h-full rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]">
            <CardContent className="h-full p-gutter-lg flex flex-col justify-between gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline">
                Promedio diario
              </span>
              <span className="font-display text-headline-md text-foreground tabular-nums">
                {avgDaily} mg
              </span>
              <span className="font-body text-label-sm text-light-optimal">
                Por encima de {dailyGoalMg.toFixed(1)} mg
              </span>
            </CardContent>
          </Card>

          <Card className="h-full rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]">
            <CardContent className="h-full p-gutter-lg flex flex-col justify-between gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline">
                Conflictos evitados
              </span>
              <span className="font-display text-headline-md text-foreground tabular-nums">
                5
              </span>
              <span className="font-body text-label-sm text-light-outline">
                En los últimos 7 días
              </span>
            </CardContent>
          </Card>
        </section>

        {/* Tendencia de Absorción */}
        <Card
          aria-labelledby="tendencia-titulo"
          className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]"
        >
          <CardContent className="p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="tendencia-titulo"
                className="font-title text-title-md text-foreground"
              >
                Tendencia de absorción
              </h2>
              <Badge
                variant="optimal"
                className="px-gutter-md py-gutter-xs rounded-full font-label text-label-sm tabular-nums"
              >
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
          </CardContent>
        </Card>

        {/* Lista Cronológica de Comidas */}
        <section
          className="flex flex-col gap-gutter-md"
          aria-label="Comidas del día"
        >
          <h2 className="font-title text-title-md text-foreground">
            Comidas registradas
          </h2>

          {activeChildMeals.length === 0 ? (
            <Card className="rounded-lg">
              <CardContent className="p-gutter-lg text-center">
                <p className="font-body text-body-md text-light-outline">
                  No hay comidas registradas para este perfil.
                </p>
              </CardContent>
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
                  meal.foods.length > 1
                    ? `${meal.foods[0].name} + ${meal.foods[meal.foods.length - 1].name.toLowerCase()}`
                    : meal.foods[0]?.name || meal.meal_type;

                return (
                  <Card
                    key={meal.meal_id}
                    className={cn(
                      "rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]",
                      isConflict && "border-light-error-border"
                    )}
                  >
                    <CardContent className="p-gutter-md pb-gutter-sm flex items-center gap-gutter-md">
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
                            variant={isConflict ? "conflict" : "optimal"}
                            className="px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm"
                          >
                            {isConflict ? "Conflicto" : "Óptimo"}
                          </Badge>
                        </div>

                        <h3 className="font-title text-title-md text-foreground truncate">
                          {title}
                        </h3>
                        <span
                          className={cn(
                            "font-body text-label-sm tabular-nums",
                            isConflict ? "text-destructive" : "text-light-optimal"
                          )}
                        >
                          {meal.analysis.iron_absorbable_mg.toFixed(1)} mg absorbible
                        </span>
                      </div>
                    </CardContent>

                    <div className="px-gutter-md">
                      <Separator />
                    </div>

                    <CardFooter className="p-gutter-md pt-gutter-xs flex items-center justify-end gap-gutter-sm">
                      <Button
                        variant="ghost"
                        asChild
                        className="min-h-[44px] px-gutter-md rounded-full font-label text-label-md"
                      >
                        <Link
                          href={`/detail?id=${encodeURIComponent(meal.meal_id)}`}
                        >
                          Ver detalle
                        </Link>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => void removeMealForActiveChild(meal.meal_id)}
                        className="min-h-[44px] px-gutter-md rounded-full text-destructive hover:text-destructive hover:bg-light-error-container font-label text-label-md gap-gutter-xs"
                      >
                        <MaterialIcon name="delete" className="text-[18px]" />
                        <span>Eliminar</span>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })
          )}
        </section>
      </main>
    </div>
  );
}
