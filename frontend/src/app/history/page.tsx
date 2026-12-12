"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useAppState } from "@/lib/store";
import { Card } from "@/components/ui/Card";
import { ConflictBanner } from "@/components/ui/ConflictBanner";

export default function HistoryPage() {
  const { meals, inventory, activeConflicts, removeMealRecord, saveInventory } =
    useAppState();
  const [tab, setTab] = useState<"meals" | "inventory">("meals");

  const removeInventoryItem = async (id: string) => {
    await saveInventory(inventory.filter((i) => i.id !== id));
  };

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-[24px] font-bold text-ink">
          Historial e inventario
        </h1>
        <p className="text-[15px] text-muted">
          Revisa los horarios del día y los alimentos guardados en tu hogar.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab("meals")}
          className={`min-h-[44px] rounded-md text-[14px] font-medium ${
            tab === "meals"
              ? "bg-action text-white"
              : "bg-g-alt text-ink"
          }`}
        >
          Comidas de hoy ({meals.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("inventory")}
          className={`min-h-[44px] rounded-md text-[14px] font-medium ${
            tab === "inventory"
              ? "bg-action text-white"
              : "bg-g-alt text-ink"
          }`}
        >
          Despensa ({inventory.length})
        </button>
      </div>

      {tab === "meals" ? (
        <div className="space-y-4">
          {activeConflicts.length > 0 && (
            <div className="space-y-2.5">
              {activeConflicts.map((c, idx) => (
                <ConflictBanner key={c.id || idx} conflict={c} />
              ))}
            </div>
          )}

          {meals.length === 0 ? (
            <Card className="space-y-3 text-center py-6">
              <p className="text-[15px] text-muted">
                No hay comidas registradas todavía.
              </p>
              <Link href="/capture" className="btn-primary w-full">
                <span>Registrar primera comida</span>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {meals.map((meal) => (
                <Card key={meal.meal_id} variant="elevated" className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/result?id=${encodeURIComponent(meal.meal_id)}`}
                      className="flex-1 min-w-0"
                    >
                      <p className="text-[15px] font-semibold text-ink capitalize">
                        {meal.meal_type} ·{" "}
                        <span className="font-mono-num">{meal.meal_time}</span>
                      </p>
                      <p className="text-[14px] text-muted truncate">
                        {meal.foods.map((f) => f.name).join(", ")}
                      </p>
                    </Link>

                    <button
                      type="button"
                      onClick={() => void removeMealRecord(meal.meal_id)}
                      aria-label={`Eliminar ${meal.meal_type}`}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-muted hover:text-danger"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[13px] pt-2 border-t border-[rgba(26,31,28,0.1)]">
                    <span className="text-muted">
                      Hierro total:{" "}
                      <span className="font-mono-num text-ink">
                        {meal.analysis.iron_total_mg.toFixed(2)} mg
                      </span>
                    </span>
                    <span className="font-mono-num font-bold text-action">
                      {meal.analysis.iron_absorbable_mg.toFixed(2)} mg absorbible
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {inventory.length === 0 ? (
            <Card className="space-y-3 text-center py-6">
              <p className="text-[15px] text-muted">
                Tu inventario está vacío. Escanea tu refrigerador para recibir recetas exactas.
              </p>
              <Link href="/onboarding/fridge" className="btn-primary w-full">
                <span>Escanear refrigerador</span>
              </Link>
            </Card>
          ) : (
            <>
              {inventory.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg bg-g-alt px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[15px] font-medium text-ink">
                      {item.name}
                    </p>
                    <p className="text-[13px] text-muted">
                      <span className="font-mono-num">
                        {item.quantity} {item.unit}
                      </span>{" "}
                      · {item.category}
                      {item.isInhibitor && (
                        <span className="ml-2 text-warn font-medium">
                          ⚠️ Lácteo / Inhibidor
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeInventoryItem(item.id)}
                    aria-label={`Quitar ${item.name}`}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-muted hover:text-danger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <Link href="/onboarding/fridge" className="btn-secondary w-full">
                <span>Actualizar foto del refrigerador</span>
              </Link>
            </>
          )}
        </div>
      )}
    </section>
  );
}
