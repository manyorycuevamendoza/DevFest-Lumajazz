"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState, type InventoryItem } from "@/lib/store";
import { FridgeScanner } from "@/components/onboarding/FridgeScanner";
import { Button } from "@/components/ui/Button";

export default function OnboardingFridgePage() {
  const router = useRouter();
  const { profile, inventory, saveInventory, completeOnboarding } = useAppState();
  const [items, setItems] = useState<InventoryItem[]>(inventory);

  const handleFinish = async () => {
    await saveInventory(items);
    await completeOnboarding();
    router.push("/");
  };

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px] text-muted">
          <span>Paso 3 de 3</span>
          <span>Inventario del hogar</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-g-alt overflow-hidden">
          <div className="h-full w-full bg-action rounded-full" />
        </div>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-[24px] font-bold text-ink">
          ¿Qué tienes en el refrigerador?
        </h1>
        <p className="text-[16px] text-muted">
          Los lácteos se marcan con alerta porque reducen la absorción del hierro.
        </p>
      </div>

      <FridgeScanner
        ageMonths={profile.ageMonths}
        items={items}
        onChange={setItems}
      />

      <Button
        type="button"
        variant="primary"
        onClick={() => void handleFinish()}
      >
        <span>Finalizar y abrir IronCoach</span>
      </Button>
    </section>
  );
}
