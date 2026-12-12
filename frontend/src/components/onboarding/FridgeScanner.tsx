"use client";

import React, { useRef, useState } from "react";
import { Camera, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { analyzeFoodPhoto, fetchDemoPresets } from "@/lib/api";
import { QUICK_PERUVIAN_FOODS } from "@/lib/constants";
import type { InventoryItem } from "@/lib/store";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface FridgeScannerProps {
  ageMonths: number;
  items: InventoryItem[];
  onChange: (next: InventoryItem[]) => void;
}

export function FridgeScanner({
  ageMonths,
  items,
  onChange,
}: FridgeScannerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualName, setManualName] = useState(QUICK_PERUVIAN_FOODS[0].name);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeFoodPhoto({
        file,
        edadMeses: ageMonths,
        scanMode: "fridge",
      });
      const mapped: InventoryItem[] = res.detected_foods.map((f, idx) => ({
        id: `${f.food_id || f.name}_${Date.now()}_${idx}`,
        name: f.name,
        quantity: Number(f.quantity ?? f.quantity_grams ?? f.quantity_ml ?? 100),
        unit: f.unit || (f.quantity_ml ? "ml" : "g"),
        category: f.category,
        confidence: f.confidence,
        isInhibitor: f.category === "lacteo" || f.category === "bebida",
      }));
      onChange(mapped);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos analizar la foto del refrigerador. Puedes usar el inventario ejemplo o agregar alimentos manualmente."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = async () => {
    setLoading(true);
    setError(null);
    try {
      const presets = await fetchDemoPresets();
      onChange(
        presets.fridge_preset.map((item, idx) => ({
          id: `${item.food_id || item.name}_${idx}`,
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
          confidence: item.confidence,
          isInhibitor: Boolean(item.isInhibitor),
        }))
      );
    } catch {
      onChange([
        { id: "higado", name: "Hígado de pollo", quantity: 200, unit: "g", category: "carne", confidence: 0.95 },
        { id: "lentejas", name: "Lentejas", quantity: 500, unit: "g", category: "menestra", confidence: 0.92 },
        { id: "naranja", name: "Naranja, fruta", quantity: 360, unit: "g", category: "fruta", confidence: 0.94 },
        { id: "leche", name: "Leche entera", quantity: 1000, unit: "ml", category: "lacteo", confidence: 0.95, isInhibitor: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddManual = () => {
    const found = QUICK_PERUVIAN_FOODS.find((q) => q.name === manualName);
    if (!found) return;
    onChange([
      ...items,
      {
        id: `${found.food_id}_${Date.now()}`,
        name: found.name,
        quantity: found.quantity,
        unit: found.unit,
        category: found.category,
        confidence: 1,
        isInhibitor: found.category === "lacteo" || found.category === "bebida",
      },
    ]);
  };

  const handleRemove = (id: string) => {
    onChange(items.filter((i) => i.id !== id));
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />

      <Card className="flex flex-col items-center text-center gap-3 py-6">
        <div
          className="w-20 h-20 rounded-full bg-white flex items-center justify-center text-[36px] border border-[rgba(26,31,28,0.12)]"
          aria-hidden="true"
        >
          ❄️
        </div>
        <p className="text-[15px] text-ink font-medium">
          Fotografía tu refri o despensa para identificar alimentos peruanos
        </p>

        <div className="w-full space-y-2.5 pt-2">
          <Button
            type="button"
            variant="primary"
            onClick={() => fileRef.current?.click()}
            disabled={loading}
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span>{loading ? "Analizando refrigerador..." : "Tomar foto al refri"}</span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            onClick={() => void handleLoadSample()}
            disabled={loading}
          >
            <ImageIcon className="w-5 h-5" aria-hidden="true" />
            <span>Cargar inventario demo de casa</span>
          </Button>
        </div>
      </Card>

      {error && (
        <p className="text-[14px] text-danger bg-[rgba(220,38,38,0.08)] rounded-md px-4 py-3">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-[14px] font-medium text-muted">
            Detectamos en tu refrigerador ({items.length})
          </p>
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg bg-g-alt px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-ink truncate">
                  {item.name}
                </p>
                <p className="text-[13px] text-muted">
                  <span className="font-mono-num">
                    ~{item.quantity} {item.unit}
                  </span>{" "}
                  · {item.category}
                  {item.isInhibitor && (
                    <span className="ml-2 text-warn font-medium">
                      ⚠️ Inhibidor de hierro
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                aria-label={`Quitar ${item.name}`}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-muted hover:text-danger"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 space-y-2">
        <label
          htmlFor="manual-fridge-food"
          className="block text-[14px] font-medium text-ink"
        >
          Agregar ingrediente manualmente
        </label>
        <div className="flex gap-2">
          <select
            id="manual-fridge-food"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            className="field-input flex-1"
          >
            {QUICK_PERUVIAN_FOODS.map((f) => (
              <option key={f.food_id} value={f.name}>
                {f.emoji} {f.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddManual}
            aria-label="Agregar ingrediente"
            className="btn-secondary shrink-0 px-4"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Agregar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
