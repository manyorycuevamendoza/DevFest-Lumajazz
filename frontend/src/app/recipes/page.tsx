"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Wallet } from "lucide-react";
import { fetchRecipes, type RecommendationsResponse } from "@/lib/api";
import { useAppState } from "@/lib/store";
import { Card } from "@/components/ui/Card";

export default function RecipesPage() {
  const { profile, appliances, inventory, dailyAbsorbableMg } = useAppState();
  const [data, setData] = useState<RecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchRecipes({
          edadMeses: profile.ageMonths,
          appliances,
          inventoryNames: inventory.map((i) => i.name),
          consumedMg: dailyAbsorbableMg,
        });
        if (active) setData(res);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las recetas desde el backend."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [profile.ageMonths, appliances, inventory, dailyAbsorbableMg]);

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[24px] font-bold text-ink">Recetas sugeridas</h1>
        <p className="text-[15px] text-muted">
          Filtradas por tu cocina disponible e ingredientes de tu refrigerador.
        </p>
      </div>

      {loading && (
        <Card>
          <p className="text-[15px] text-muted">
            Calculando recetas peruanas con mayor hierro absorbible...
          </p>
        </Card>
      )}

      {error && (
        <Card className="space-y-3">
          <p className="text-[14px] text-danger">{error}</p>
          <p className="text-[13px] text-muted">
            Asegúrate de tener el servidor FastAPI corriendo en{" "}
            <span className="font-mono-num">
              {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}
            </span>
            .
          </p>
        </Card>
      )}

      {data && (
        <>
          <Card variant="elevated" className="space-y-2">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-muted">Hierro absorbible pendiente hoy</span>
              <span className="font-mono-num font-bold text-action text-[18px]">
                {data.remaining_absorbable_mg.toFixed(2)} mg
              </span>
            </div>
            <ul className="space-y-1 text-[13px] text-muted">
              {data.schedule_tips.map((tip, idx) => (
                <li key={idx}>• {tip}</li>
              ))}
            </ul>
          </Card>

          <div className="space-y-4">
            {data.recipes.map((recipe) => (
              <Card key={recipe.id} variant="elevated" className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[13px] font-medium text-action capitalize">
                      {recipe.meal_type}
                    </span>
                    <h2 className="text-[18px] font-bold text-ink">
                      {recipe.name}
                    </h2>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-num text-[18px] font-bold text-action block">
                      +{recipe.iron_absorbable_mg.toFixed(2)} mg
                    </span>
                    <span className="text-[13px] text-muted">absorbible</span>
                  </div>
                </div>

                <p className="text-[14px] text-muted">{recipe.description}</p>

                <div className="flex flex-wrap gap-4 text-[13px] text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-muted" aria-hidden="true" />
                    <span className="font-mono-num">{recipe.prep_minutes} min</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-muted" aria-hidden="true" />
                    <span className="font-mono-num">
                      Compra aprox: S/. {recipe.out_of_pocket_soles.toFixed(2)}
                    </span>
                    <span className="text-muted">
                      (total S/. {recipe.total_cost_soles.toFixed(2)})
                    </span>
                  </span>
                </div>

                <div className="text-[13px] bg-g-alt rounded-md p-3 space-y-1">
                  <p className="font-medium text-ink">
                    Ingredientes:{" "}
                    {recipe.ingredients
                      .map((ing) => `${ing.name} (${ing.quantity}${ing.unit})`)
                      .join(" · ")}
                  </p>
                  {recipe.matched_ingredients.length > 0 && (
                    <p className="text-ok">
                      ✓ Ya tienes en casa: {recipe.matched_ingredients.join(", ")}
                    </p>
                  )}
                  <p className="text-muted">💡 {recipe.tip}</p>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <Link href="/capture" className="btn-primary w-full">
        <span>Registrar comida preparada</span>
      </Link>
    </section>
  );
}
