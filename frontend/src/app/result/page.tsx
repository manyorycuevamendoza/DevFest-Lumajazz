"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAppState } from "@/lib/store";
import { MealResult } from "@/components/food/MealResult";
import { Card } from "@/components/ui/Card";

function ResultContent() {
  const searchParams = useSearchParams();
  const mealId = searchParams.get("id");
  const { meals } = useAppState();

  const meal =
    (mealId ? meals.find((m) => m.meal_id === mealId) : null) ||
    meals[meals.length - 1];

  if (!meal) {
    return (
      <Card className="space-y-4 text-center py-8">
        <p className="text-[16px] font-medium text-ink">
          Aún no hay un análisis nutricional seleccionado.
        </p>
        <Link href="/capture" className="btn-primary w-full">
          <span>Registrar comida</span>
        </Link>
      </Card>
    );
  }

  return <MealResult meal={meal} />;
}

export default function ResultPage() {
  return (
    <section data-enter className="space-y-4">
      <Suspense
        fallback={
          <div className="py-8 text-center text-muted text-[15px]">
            Cargando resultado nutricional...
          </div>
        }
      >
        <ResultContent />
      </Suspense>
    </section>
  );
}
