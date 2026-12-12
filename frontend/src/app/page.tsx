"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAppState } from "@/lib/store";
import { fetchRecipes, type RecipeRecommendation } from "@/lib/api";
import {
  DEFAULT_SUGGESTION_IMAGE,
  formatChildAge,
  formatTime12h,
  getInitials,
} from "@/lib/constants";
import { LoginView } from "@/components/auth/LoginView";
import { BottomNav } from "@/components/layout/BottomNav";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FoodAvatar } from "@/components/food/FoodAvatar";

const WEEK_DAYS = [
  { label: "Lun", day: 7 },
  { label: "Mar", day: 8 },
  { label: "Mié", day: 9 },
  { label: "Jue", day: 10 },
  { label: "Vie", day: 11 },
  { label: "Sáb", day: 12 },
  { label: "Dom", day: 13 },
];

export default function HomePage() {
  const {
    ready,
    sessionMode,
    caregiverName,
    activeChild,
    activeChildMeals,
    activeChildConflicts,
    dailyGoalMg,
    dailyAbsorbableMg,
    dailyTotalIronMg,
    dailyAbsorptionPct,
    dailyHemoMg,
    dailyNoHemoMg,
    hasVitaminCActive,
  } = useAppState();

  const [selectedDay, setSelectedDay] = useState(12);
  const [topRecipe, setTopRecipe] = useState<RecipeRecommendation | null>(null);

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

  if (!ready) {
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
  const progressRatio = Math.min(dailyAbsorbableMg / Math.max(dailyGoalMg, 0.1), 1);
  const strokeDashoffset = Math.round(ringCircumference * (1 - progressRatio));
  const goalMet = dailyAbsorbableMg >= dailyGoalMg;
  const primaryConflict = activeChildConflicts[0];
  const conflictingIds = new Set(
    activeChildConflicts.flatMap((c) => c.conflictingMealIds)
  );

  const initials = getInitials(activeChild.firstName, activeChild.lastName);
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
            className="w-[44px] h-[44px] rounded-full bg-light-primary-tint border border-light-error-border text-light-primary font-label text-label-md flex items-center justify-center shrink-0 active:scale-95 transition-transform duration-state-change"
          >
            <span>{initials}</span>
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
              <button
                key={item.day}
                type="button"
                aria-current={isSelected ? "date" : undefined}
                onClick={() => setSelectedDay(item.day)}
                className={`min-h-[48px] rounded-full flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-colors duration-state-change ${
                  isSelected
                    ? "bg-light-primary text-light-on-primary shadow-sm"
                    : "text-light-outline hover:text-light-on-surface"
                }`}
              >
                <span className="font-label text-label-sm">{item.label}</span>
                <span className="font-mono text-label-sm tabular-nums">
                  {item.day}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content: 4 Niveles */}
      <main className="flex-1 px-5 pt-2 pb-[104px] flex flex-col gap-4">
        {/* NIVEL 1 — Tarjeta Hero Unificada */}
        <section
          aria-label="Resumen de hierro del día"
          className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)] border border-light-outline-variant flex flex-col gap-gutter-md"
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
                  {dailyAbsorbableMg.toFixed(1)} mg
                </span>
                <span className="font-body text-label-sm text-light-outline tabular-nums">
                  de {dailyGoalMg.toFixed(1)} mg/día
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span
                className={`self-start inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                  goalMet
                    ? "bg-light-optimal-tint text-light-on-optimal-tint"
                    : "bg-light-secondary-container text-light-on-secondary-container"
                }`}
              >
                {goalMet ? "Meta cumplida" : "En progreso"}
              </span>
              <div className="flex items-center justify-between pt-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                <span className="font-body text-body-md text-light-outline">
                  Hierro total
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {dailyTotalIronMg.toFixed(1)} mg
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-outline">
                  Absorción
                </span>
                <span className="font-mono text-mono-md text-light-optimal tabular-nums">
                  {dailyAbsorptionPct}%
                </span>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-light-outline-variant" role="separator" />

          <div className="grid grid-cols-3 gap-gutter-sm text-center">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline">
                Hemo
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {dailyHemoMg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs border-x border-light-outline-variant">
              <span className="font-label text-label-sm text-light-outline">
                No hemo
              </span>
              <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                {dailyNoHemoMg.toFixed(1)} mg
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-outline">
                Vitamina C
              </span>
              <span
                className={`font-label text-mono-md ${
                  hasVitaminCActive ? "text-light-optimal" : "text-light-outline"
                }`}
              >
                {hasVitaminCActive ? "Activa" : "Pendiente"}
              </span>
            </div>
          </div>
        </section>

        {/* NIVEL 2 — Alerta Accionable (Reloj de Conflictos) */}
        {primaryConflict && (
          <section
            role="alert"
            className="bg-light-error-container rounded-lg p-gutter-md border border-light-error-border flex flex-col gap-gutter-sm"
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
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-error-container font-label text-label-sm tabular-nums">
                {primaryConflict.gapLabel}
              </span>
            </div>

            <div className="bg-light-surface-container-lowest rounded-md px-gutter-md py-gutter-sm border border-light-error-border/60 flex items-center justify-between gap-gutter-xs">
              <div className="flex flex-col items-start">
                <span className="font-mono text-label-md text-light-on-surface tabular-nums">
                  {primaryConflict.ironMealTime}
                </span>
                <span className="font-label text-label-sm text-light-outline">
                  {primaryConflict.ironMealLabel}
                </span>
              </div>
              <div className="flex-1 h-1 mx-gutter-sm rounded-full bg-light-error-border" />
              <div className="flex flex-col items-end">
                <span className="font-mono text-label-md text-light-error tabular-nums">
                  {primaryConflict.inhibitorMealTime}
                </span>
                <span className="font-label text-label-sm text-light-on-error-container">
                  {primaryConflict.inhibitorMealLabel}
                </span>
              </div>
            </div>

            <p className="font-body text-body-md text-light-on-error-container text-pretty">
              {primaryConflict.advice}
            </p>
          </section>
        )}

        {/* NIVEL 3 — Próxima Comida Sugerida */}
        <article className="bg-light-card-hemo rounded-lg p-gutter-md border border-light-outline-variant flex items-center gap-gutter-md">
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
        </article>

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

          {activeChildMeals.length === 0 ? (
            <Link
              href="/capture"
              className="bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant shadow-[0_4px_16px_rgba(28,25,23,0.05)] text-center flex flex-col gap-1"
            >
              <span className="font-title text-title-md text-light-on-surface">
                Aún no hay comidas registradas hoy
              </span>
              <span className="font-body text-body-md text-light-primary">
                Toca Capturar para registrar el primer plato
              </span>
            </Link>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {activeChildMeals.map((meal) => {
                const isConflict = conflictingIds.has(meal.meal_id);
                const firstFood = meal.foods[0] || {
                  name: meal.meal_type,
                  category: "otro",
                };
                const capType =
                  meal.meal_type.charAt(0).toUpperCase() +
                  meal.meal_type.slice(1);
                const summaryNames =
                  meal.foods.length > 1
                    ? `${meal.foods[0].name} + ${meal.foods[meal.foods.length - 1].name.toLowerCase()}`
                    : meal.foods[0]?.name || "Comida";

                return (
                  <Link
                    key={meal.meal_id}
                    href={`/detail?id=${encodeURIComponent(meal.meal_id)}`}
                    className={`bg-light-surface-container-lowest rounded-lg p-gutter-md border shadow-[0_4px_16px_rgba(28,25,23,0.05)] flex items-center justify-between gap-gutter-md active:scale-95 transition-transform duration-state-change ${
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
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <p className="font-body text-label-sm text-light-outline text-center pt-1">
          Estimaciones orientativas basadas en la Tabla Peruana de Alimentos (INS). No sustituyen indicación médica.
        </p>
      </main>

      <BottomNav />
    </div>
  );
}
