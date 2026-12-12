"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AGE_GROUPS } from "@/lib/constants";
import { useAppState } from "@/lib/store";
import { Button } from "@/components/ui/Button";

export default function OnboardingProfilePage() {
  const router = useRouter();
  const { profile, saveProfile } = useAppState();

  const [caregiverName, setCaregiverName] = useState(profile.caregiverName);
  const [childName, setChildName] = useState(profile.childName);
  const [ageMonths, setAgeMonths] = useState(profile.ageMonths);
  const [weightKg, setWeightKg] = useState(String(profile.weightKg));
  const [hasSupplement, setHasSupplement] = useState(profile.hasSupplement);

  const selectedBand =
    ageMonths <= 12 ? "6-12m" : ageMonths <= 24 ? "12-24m" : "24-35m";

  const isValid = childName.trim().length > 0 && Number(weightKg) > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    await saveProfile({
      caregiverName: caregiverName.trim() || "Cuidador",
      childName: childName.trim(),
      ageMonths,
      weightKg: Number(weightKg),
      hasSupplement,
    });
    router.push("/onboarding/kitchen");
  };

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px] text-muted">
          <span>Paso 1 de 3</span>
          <span>Perfil del niño</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-g-alt overflow-hidden">
          <div className="h-full w-1/3 bg-action rounded-full" />
        </div>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-[28px] font-bold text-ink">
          ¿Para quién es IronCoach?
        </h1>
        <p className="text-[16px] text-muted">
          Te ayudamos a optimizar el hierro que absorbe tu bebé según su edad.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="caregiver-name"
            className="block text-[14px] font-medium text-ink mb-1.5"
          >
            Tu nombre (mamá, papá o cuidador)
          </label>
          <input
            id="caregiver-name"
            type="text"
            value={caregiverName}
            onChange={(e) => setCaregiverName(e.target.value)}
            placeholder="María"
            className="field-input"
          />
        </div>

        <div>
          <label
            htmlFor="child-name"
            className="block text-[14px] font-medium text-ink mb-1.5"
          >
            Nombre del niño o niña
          </label>
          <input
            id="child-name"
            type="text"
            required
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="Juanito"
            className="field-input"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-[14px] font-medium text-ink">
            Rango de edad
          </span>
          <div className="grid grid-cols-3 gap-2">
            {AGE_GROUPS.map((group) => {
              const active = selectedBand === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setAgeMonths(group.defaultMonths)}
                  className={`min-h-[48px] rounded-md px-2 text-[14px] font-medium transition-colors ${
                    active
                      ? "bg-action text-white"
                      : "bg-g-alt text-ink hover:bg-[#e5ece3]"
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="child-age-months"
              className="block text-[14px] font-medium text-ink mb-1.5"
            >
              Edad exacta (meses)
            </label>
            <input
              id="child-age-months"
              type="number"
              min={6}
              max={35}
              value={ageMonths}
              onChange={(e) => setAgeMonths(Number(e.target.value))}
              className="field-input font-mono-num"
            />
          </div>

          <div>
            <label
              htmlFor="child-weight"
              className="block text-[14px] font-medium text-ink mb-1.5"
            >
              Peso aproximado (kg)
            </label>
            <input
              id="child-weight"
              type="number"
              step="0.1"
              min={4}
              max={25}
              inputMode="decimal"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="field-input font-mono-num"
            />
          </div>
        </div>

        <div className="rounded-lg bg-g-alt p-4 flex items-center justify-between gap-3">
          <div>
            <label
              htmlFor="supplement-toggle"
              className="text-[15px] font-medium text-ink block"
            >
              ¿Recibe suplemento de hierro?
            </label>
            <span className="text-[13px] text-muted">
              Gotas de sulfato ferroso o micronutrientes MINSA
            </span>
          </div>
          <input
            id="supplement-toggle"
            type="checkbox"
            checked={hasSupplement}
            onChange={(e) => setHasSupplement(e.target.checked)}
            className="w-6 h-6 accent-[#2D9E6B]"
          />
        </div>

        <Button type="submit" variant="primary" disabled={!isValid}>
          <span>Continuar</span>
        </Button>
      </form>
    </section>
  );
}
