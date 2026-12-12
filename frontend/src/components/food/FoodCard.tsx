"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import type { DetectedFoodItem } from "@/lib/api";
import { FOOD_CATEGORY_EMOJI } from "@/lib/constants";
import { Stepper } from "@/components/ui/Stepper";

interface FoodCardProps {
  food: DetectedFoodItem;
  onUpdateQuantity: (next: number) => void;
  onRemove: () => void;
}

export function FoodCard({
  food,
  onUpdateQuantity,
  onRemove,
}: FoodCardProps) {
  const isLiquid = food.quantity_ml != null || food.category === "lacteo" || food.category === "bebida";
  const unit = isLiquid ? "ml" : "g";
  const currentQty = Math.round(
    Number(food.quantity_grams ?? food.quantity_ml ?? food.quantity ?? 100)
  );
  const emoji = FOOD_CATEGORY_EMOJI[food.category] || "🍽️";
  const confPct = Math.round((food.confidence ?? 1) * 100);
  const isLowConfidence = (food.confidence ?? 1) < 0.7;

  return (
    <div className="rounded-lg bg-g-alt p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[20px]" aria-hidden="true">
              {emoji}
            </span>
            <p className="text-[16px] font-medium text-ink truncate">
              {isLowConfidence ? `Revisar: ${food.name}` : food.name}
            </p>
          </div>
          <p className="text-[13px] text-muted mt-0.5">
            {food.category} · confianza {confPct}%
          </p>
        </div>

        <button
          type="button"
          onClick={onRemove}
          aria-label={`Eliminar ${food.name}`}
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-sm text-muted hover:text-danger"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[13px] text-muted">Porción estimada</span>
        <Stepper
          value={currentQty}
          unit={unit}
          step={10}
          min={5}
          label={food.name}
          onChange={onUpdateQuantity}
        />
      </div>
    </div>
  );
}
