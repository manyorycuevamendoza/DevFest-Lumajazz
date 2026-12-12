"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import {
  detectChildMealConflicts,
  fetchRecipes,
  type RecipeRecommendation,
} from "@/lib/api";
import {
  DEFAULT_SUGGESTION_IMAGE,
  formatChildAge,
  formatMealShortSummary,
  formatTime12h,
} from "@/lib/constants";
import { LoginView } from "@/components/auth/LoginView";
import { BottomNav } from "@/components/layout/BottomNav";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const WEEK_DAYS = [
  { label: "Lun", day: 7, date: "2026-12-07" },
  { label: "Mar", day: 8, date: "2026-12-08" },
  { label: "Mié", day: 9, date: "2026-12-09" },
  { label: "Jue", day: 10, date: "2026-12-10" },
  { label: "Vie", day: 11, date: "2026-12-11" },
  { label: "Sáb", day: 12, date: "2026-12-12" },
  { label: "Dom", day: 13, date: "2026-12-13" },
];

export default function HomePage() {
  const router = useRouter();
  const {
    ready,
    authChecked,
    sessionMode,
    onboardingCompleted,
    caregiverName,
    activeChild,
    activeChildMeals,
    todayMeals,
    activeChildConflicts,
    dailyGoalMg,
    dailyAbsorbableMg,
    dailyTotalIronMg,
    dailyAbsorptionPct,
    dailyHemoMg,
    dailyNoHemoMg,
    hasVitaminCActive,
  } = useAppState();

  // Sin hijo cargado o sin onboarding → forzar flujo de registro
  const needsOnboarding =
    sessionMode !== "guest" &&
    (!activeChild.id || (sessionMode === "firebase" && !onboardingCompleted));
  useEffect(() => {
    if (authChecked && needsOnboarding) {
      router.replace("/onboarding");
    }
  }, [authChecked, needsOnboarding, router]);

  const [selectedDay, setSelectedDay] = useState(12);
  const [topRecipe, setTopRecipe] = useState<RecipeRecommendation | null>(null);

  const selectedDate =
    WEEK_DAYS.find((d) => d.day === selectedDay)?.date || "2026-12-12";
  const isTodaySelected = selectedDate === "2026-12-12";

  const dayView = useMemo(() => {
    if (isTodaySelected) {
      return {
        meals: todayMeals,
        conflicts: activeChildConflicts,
        absorbableMg: dailyAbsorbableMg,
        totalIronMg: dailyTotalIronMg,
        absorptionPct: dailyAbsorptionPct,
        hemoMg: dailyHemoMg,
        noHemoMg: dailyNoHemoMg,
        vitCActive: hasVitaminCActive,
      };
    }

    const meals = activeChildMeals.filter((m) => m.meal_date === selectedDate);
    const conflicts = detectChildMealConflicts(meals);
    let absorbable = 0;
    let total = 0;
    let hemo = 0;
    let noHemo = 0;
    let vitC = false;

    for (const m of meals) {
      absorbable += Number(m.analysis?.iron_absorbable_mg || 0);
      total += Number(m.analysis?.iron_total_mg || 0);
      if ((m.analysis?.enhancers || []).some((e) => e.type === "vitamin_c")) {
        vitC = true;
      }
      for (const src of m.analysis?.iron_sources || []) {
        if (src.type === "hemo") hemo += Number(src.iron_absorbable_mg || 0);
        else noHemo += Number(src.iron_absorbable_mg || 0);
      }
    }

    const rate = total > 0 ? Math.round((absorbable / total) * 100) : 0;
    return {
      meals,
      conflicts,
      absorbableMg: Number(absorbable.toFixed(1)),
      totalIronMg: Number(total.toFixed(1)),
      absorptionPct: rate,
      hemoMg: Number(hemo.toFixed(1)),
      noHemoMg: Number(noHemo.toFixed(1)),
      vitCActive: vitC,
    };
  }, [
    isTodaySelected,
    todayMeals,
    activeChildConflicts,
    dailyAbsorbableMg,
    dailyTotalIronMg,
    dailyAbsorptionPct,
    dailyHemoMg,
    dailyNoHemoMg,
    hasVitaminCActive,
    activeChildMeals,
    selectedDate,
  ]);

  useEffect(() => {
    if (sessionMode === "guest") return;
    let active = true;
    const load = async () => {
      const res = await fetchRecipes({
        edadMeses: activeChild.ageMonths,
        consumedMg: dailyAbsorbableMg,
      });
      if (active && res?.recipes?.length) {
        setTopRecipe(res.recipes[0]);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [sessionMode, activeChild.ageMonths, dailyAbsorbableMg]);

  if (!ready || !authChecked || needsOnboarding) {
    return (
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex items-center justify-center">
        <p className="font-body text-body-md text-light-outline">
          Cargando IronCoach...
        </p>
      </div>
    );
  }

  if (sessionMode === "guest") {
    return <LoginView />;
  }

  const ringCircumference = 314;
  const progressRatio = Math.min(
    dayView.absorbableMg / Math.max(dailyGoalMg, 0.1),
    1
  );
  const strokeDashoffset = Math.round(ringCircumference * (1 - progressRatio));
  const goalMet = dayView.absorbableMg >= dailyGoalMg;
  const primaryConflict = dayView.conflicts[0];
  const conflictingIds = new Set(
    dayView.conflicts.flatMap((c) => c.conflictingMealIds)
  );

  const headerInitials =
    activeChild.firstName.trim().slice(0, 2).toUpperCase() || "IC";
  const suggestionPrice = topRecipe
    ? `S/ ${topRecipe.total_cost_soles.toFixed(2)}`
    : "S/ 3.50";
  const suggestionText = topRecipe
    ? `${topRecipe.name} (`
    : "Sangrecita (50g) + arroz + limonada con camu camu (";
  const suggestionIron = topRecipe
    ? `${topRecipe.iron_absorbable_mg.toFixed(1)} mg absorbible`
    : "3.2 mg absorbible";

  return (
    <>
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col">
      {/* Cabecera limpia: saludo + subtítulo sutil del niño activo + Avatar */}
      <header className="bg-light-surface px-5 pt-5 pb-3 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-title-lg text-light-on-surface">
              Buenos días, {caregiverName}
            </h1>
            <span className="font-body text-body-md text-light-on-surface-variant">
              {activeChild.firstName} · {formatChildAge(activeChild.ageMonths)}
            </span>
          </div>

          <Link
            href="/profiles"
            aria-label="Cambiar perfil activo"
            className="rounded-full shrink-0 active:scale-95 transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <Avatar className="w-[44px] h-[44px] bg-light-primary-tint border border-light-error-border text-light-primary font-label text-label-md">
              <AvatarFallback className="bg-light-primary-tint text-light-primary font-label text-label-md">
                {headerInitials}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>

        {/* Tira semanal (Lun–Dom) */}
        <div
          aria-label="Calendario semanal"
          className="grid grid-cols-7 gap-gutter-xs"
        >
          {WEEK_DAYS.map((item) => {
            const isSelected = selectedDay === item.day;
            return (
              <Button
                key={item.day}
                type="button"
                variant={isSelected ? "tint" : "ghost"}
                size="sm"
                aria-current={isSelected ? "date" : undefined}
                onClick={() => setSelectedDay(item.day)}
                className={
                  isSelected
                    ? "min-h-[48px] px-0 py-0 rounded-full flex flex-col items-center justify-center gap-gutter-xs bg-light-primary-tint border border-light-primary text-light-on-primary-tint shadow-sm hover:bg-light-primary-tint"
                    : "min-h-[48px] px-0 py-0 rounded-full flex flex-col items-center justify-center gap-gutter-xs text-light-outline hover:text-light-on-surface hover:bg-light-surface-container-high/60"
                }
              >
                <span className="font-label text-label-sm">{item.label}</span>
                <span className="font-mono text-label-sm tabular-nums">
                  {item.day}
                </span>
              </Button>
            );
          })}
        </div>
      </header>

      {/* Main Content: 4 Niveles sin espacios muertos */}
      <main className="flex-1 px-5 pt-2 pb-[104px] flex flex-col gap-4">
        {/* NIVEL 1 — Tarjeta Hero Unificada */}
        <Card
          aria-label="Resumen de hierro del día"
          className="p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-2 gap-gutter-md items-center">
            <div className="relative flex items-center justify-center">
              <svg
                className="w-[128px] h-[128px] -rotate-90"
                viewBox="0 0 120 120"
                role="img"
                aria-label="Progreso de hierro absorbible"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#F0EAE6"
                  strokeWidth="10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="#C81E1E"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  className="ring-animate"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-headline-md text-light-primary tabular-nums">
                  {dayView.absorbableMg.toFixed(1)} mg
                </span>
                <span className="font-body text-label-sm text-light-outline tabular-nums">
                  de {dailyGoalMg.toFixed(1)} mg/día
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <Badge
                variant={goalMet ? "optimal" : "secondary"}
                className="self-start"
              >
                {goalMet ? "Meta cumplida" : "En progreso"}
              </Badge>
              <div className="flex items-center justify-between pt-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                <span className="font-body text-body-md text-light-outline">
                  Hierro total
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {dayView.totalIronMg.toFixed(1)} mg
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-outline">
                  Absorción
                </span>
                <span className="font-mono text-mono-md text-light-optimal tabular-nums">
                  {dayView.absorptionPct}%
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-3 gap-gutter-sm text-center">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline">
                Hemo
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {dayView.hemoMg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs border-x border-light-outline-variant">
              <span className="font-label text-label-sm text-light-outline">
                No hemo
              </span>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                {dayView.noHemoMg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline">
                Vitamina C
              </span>
              <span
                className={`font-label text-mono-md ${
                  dayView.vitCActive ? "text-light-optimal" : "text-light-outline"
                }`}
              >
                {dayView.vitCActive ? "Activa" : "Pendiente"}
              </span>
            </div>
          </div>
        </Card>

        {/* NIVEL 2 — Alerta Accionable (Reloj de Conflictos) */}
        {primaryConflict && (
          <Card
            role="alert"
            className="bg-light-error-container border-light-error-border shadow-none p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <MaterialIcon
                  name="schedule"
                  filled
                  className="text-[20px] text-light-error shrink-0"
                />
                <h2 className="font-title text-title-md text-light-on-error-container">
                  Conflicto de horario
                </h2>
              </div>
              <Badge
                variant="outline"
                className="border-none px-gutter-sm py-gutter-xs text-light-on-error-container tabular-nums"
              >
                {primaryConflict.gapLabel}
              </Badge>
            </div>

            <div className="bg-light-surface-container-lowest rounded-md px-gutter-md py-gutter-sm border border-light-error-border/60 flex items-center justify-between gap-gutter-xs">
              <div className="flex flex-col items-start max-w-[40%]">
                <span className="font-mono text-label-md text-light-on-surface tabular-nums">
                  {primaryConflict.ironMealTime}
                </span>
                <span className="font-label text-label-sm text-light-on-surface">
                  {primaryConflict.ironMealLabel}
                </span>
                <span className="font-label text-label-sm text-light-outline">
                  con hierro
                </span>
              </div>
              <div className="flex-1 h-1 mx-gutter-sm rounded-full bg-light-error-border" />
              <div className="flex flex-col items-end text-right max-w-[40%]">
                <span className="font-mono text-label-md text-light-error tabular-nums">
                  {primaryConflict.inhibitorMealTime}
                </span>
                <span className="font-label text-label-sm text-light-on-error-container">
                  {primaryConflict.inhibitorMealLabel}
                </span>
                <span className="font-label text-label-sm text-light-outline">
                  {primaryConflict.inhibitorKindLabel}
                </span>
              </div>
            </div>

            <p className="font-body text-body-md text-light-on-error-container text-pretty">
              {primaryConflict.advice}
            </p>
          </Card>
        )}

        {/* NIVEL 3 — Próxima Comida Sugerida */}
        <Card className="bg-light-card-hemo shadow-none p-gutter-md flex items-center gap-gutter-md">
          <FoodAvatar
            src={DEFAULT_SUGGESTION_IMAGE}
            foodName="Sangrecita con arroz y limonada con camu camu"
            foodId="sangrecita"
            size="lg"
            className="border border-light-surface-container-lowest shadow-sm"
          />
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-label text-label-sm text-light-primary tabular-nums">
              Próxima comida · {suggestionPrice}
            </span>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {suggestionText}
              <strong className="font-semibold text-light-primary tabular-nums">
                {suggestionIron}
              </strong>
              )
            </p>
          </div>
        </Card>

        {/* NIVEL 4 — Comidas de hoy */}
        <section
          className="flex flex-col gap-gutter-sm"
          aria-labelledby="comidas-hoy-titulo"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="comidas-hoy-titulo"
              className="font-title text-title-md text-light-on-surface"
            >
              Comidas de hoy
            </h2>
            <Link
              href="/history"
              className="min-h-[44px] px-gutter-sm inline-flex items-center font-label text-label-md text-light-primary hover:underline"
            >
              Ver todo
            </Link>
          </div>

          {dayView.meals.length === 0 ? (
            <Link href="/capture">
              <Card className="p-gutter-lg text-center flex flex-col gap-1">
                <span className="font-title text-title-md text-light-on-surface">
                  Aún no hay comidas registradas este día
                </span>
                <span className="font-body text-body-md text-light-primary">
                  Toca Capturar para registrar el primer plato
                </span>
              </Card>
            </Link>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {dayView.meals.map((meal) => {
                const isConflict = conflictingIds.has(meal.meal_id);
                const firstFood = meal.foods[0] || {
                  name: meal.meal_type,
                  category: "otro",
                };
                const capType =
                  meal.meal_type.charAt(0).toUpperCase() +
                  meal.meal_type.slice(1);
                const summaryNames =
                  meal.display_title || formatMealShortSummary(meal.foods);

                return (
                  <Link
                    key={meal.meal_id}
                    href={`/detail?id=${encodeURIComponent(meal.meal_id)}`}
                    className="block active:scale-95 transition-transform duration-state-change"
                  >
                    <Card
                      className={`p-gutter-md flex items-center justify-between gap-gutter-md ${
                        isConflict
                          ? "border-light-error-border"
                          : "border-light-outline-variant"
                      }`}
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <FoodAvatar
                          src={meal.photoUrl}
                          foodName={firstFood.name}
                          foodId={firstFood.food_id}
                          category={firstFood.category}
                          size="sm"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-title text-title-md text-light-on-surface">
                            {capType} · {formatTime12h(meal.meal_time)}
                          </span>
                          <span className="font-body text-label-sm text-light-outline truncate">
                            {summaryNames}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <span
                          className={`w-[8px] h-[8px] rounded-full ${
                            isConflict ? "bg-light-error" : "bg-light-optimal"
                          }`}
                          aria-hidden="true"
                        />
                        {isConflict ? (
                          <span className="font-label text-label-sm text-light-error">
                            Conflicto
                          </span>
                        ) : (
                          <span className="font-mono text-mono-md text-light-optimal tabular-nums">
                            {meal.analysis.iron_absorbable_mg.toFixed(1)} mg
                          </span>
                        )}
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>

    <BottomNav />
    </>
  );
}
