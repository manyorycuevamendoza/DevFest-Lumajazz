"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { APPLIANCES } from "@/lib/constants";
import { useAppState } from "@/lib/store";
import { ApplianceToggle } from "@/components/onboarding/ApplianceToggle";
import { Button } from "@/components/ui/Button";

export default function OnboardingKitchenPage() {
  const router = useRouter();
  const { appliances, saveAppliances } = useAppState();
  const [selected, setSelected] = useState<string[]>(appliances);

  const toggleAppliance = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNext = async () => {
    await saveAppliances(selected);
    router.push("/onboarding/fridge");
  };

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px] text-muted">
          <span>Paso 2 de 3</span>
          <span>Cocina disponible</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-g-alt overflow-hidden">
          <div className="h-full w-2/3 bg-action rounded-full" />
        </div>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-[24px] font-bold text-ink">
          ¿Qué tienes en tu cocina?
        </h1>
        <p className="text-[16px] text-muted">
          Solo te sugeriremos recetas peruanas que puedas preparar en casa.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {APPLIANCES.map((item) => (
          <ApplianceToggle
            key={item.id}
            id={item.id}
            label={item.label}
            emoji={item.emoji}
            selected={selected.includes(item.id)}
            onToggle={toggleAppliance}
          />
        ))}
      </div>

      <p className="text-center text-[13px] text-muted">
        ● {selected.length} de {APPLIANCES.length} seleccionados
      </p>

      <div className="space-y-3">
        <Button
          type="button"
          variant="primary"
          disabled={selected.length === 0}
          onClick={() => void handleNext()}
        >
          <span>Siguiente</span>
        </Button>
        <Link href="/onboarding/profile" className="btn-secondary w-full">
          <span>Volver al perfil</span>
        </Link>
      </div>
    </section>
  );
}
