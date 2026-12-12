"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import {
  formatChildAge,
  formatShortAge,
  getChildDailyGoalMg,
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function OnboardingPage() {
  const router = useRouter();
  const {
    authChecked,
    sessionMode,
    onboardingCompleted,
    childrenProfiles,
    addChildProfile,
    removeChildProfile,
    completeOnboarding,
  } = useAppState();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [ageUnit, setAgeUnit] = useState<"meses" | "anos">("anos");
  const [exactMonths, setExactMonths] = useState(18);
  const [selectedYears, setSelectedYears] = useState(1);
  const [extraMonths, setExtraMonths] = useState(6);
  const [hasSupplement, setHasSupplement] = useState(true);
  const [hiddenChipIds, setHiddenChipIds] = useState<string[]>([]);
  const [savedChipIds, setSavedChipIds] = useState<string[]>([]);

  const visibleChips = useMemo(() => {
    return childrenProfiles.filter(
      (c) =>
        (!onboardingCompleted || savedChipIds.includes(c.id)) &&
        !hiddenChipIds.includes(c.id)
    );
  }, [childrenProfiles, onboardingCompleted, savedChipIds, hiddenChipIds]);

  const computedTotalMonths =
    ageUnit === "meses" ? exactMonths : selectedYears * 12 + extraMonths;

  const fullName = lastName.trim()
    ? `${firstName.trim() || "Tu hijo"} ${lastName.trim()}`
    : firstName.trim() || "Tu hijo";

  const ageLabel =
    ageUnit === "meses"
      ? `${exactMonths} meses`
      : selectedYears >= 3
      ? "3+ años"
      : formatChildAge(selectedYears * 12 + extraMonths);

  const goalMg = getChildDailyGoalMg(computedTotalMonths).toFixed(1);
  const suppText = hasSupplement
    ? "Alertas de horario activas"
    : "Seguimiento por comidas";

  const handleSaveAndAddAnother = () => {
    const added = addChildProfile(
      {
        firstName: firstName.trim() || "Hijo",
        lastName: lastName.trim(),
        ageMonths: computedTotalMonths,
        hasSupplement,
      },
      false
    );
    setSavedChipIds((prev) =>
      prev.includes(added.id) ? prev : [...prev, added.id]
    );
    setFirstName("");
  };

  const handleRemoveChip = (id: string) => {
    setHiddenChipIds((prev) => [...prev, id]);
    removeChildProfile(id);
  };

  const handleStart = () => {
    if (firstName.trim()) {
      addChildProfile(
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          ageMonths: computedTotalMonths,
          hasSupplement,
        },
        true
      );
    }
    completeOnboarding();
    router.push("/");
  };

  if (!authChecked) {
    return (
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-light-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between animate-enter">
      <div className="flex flex-col gap-gutter-md">
        {/* Cabecera cálida (#FDF2F0 -> #FAF7F5) */}
        <header className="bg-gradient-to-b from-light-card-hemo to-light-surface px-5 pt-3 pb-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="hover:bg-light-surface-container-lowest"
            >
              <Link
                href={sessionMode === "guest" ? "/login" : "/profiles"}
                aria-label={
                  sessionMode !== "guest"
                    ? "Volver a perfiles"
                    : "Volver al inicio de sesión"
                }
              >
                <MaterialIcon name="arrow_back" className="text-[22px]" />
              </Link>
            </Button>

            <div className="w-[44px] h-[44px] rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
              <MaterialIcon
                name="child_care"
                filled
                className="text-[22px]"
              />
            </div>

            <div className="w-[44px]" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-1 text-center px-2">
            <h1 className="font-headline text-headline-md text-light-on-surface text-balance">
              Configuremos el perfil de tu hijo
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Calculamos la meta diaria de hierro y los horarios seguros según su edad.
            </p>
          </div>
        </header>

        {/* Fila de hijos agregados (chips horizontales compactos) */}
        {visibleChips.length > 0 && (
          <div
            className="px-5 flex items-center gap-2 overflow-x-auto"
            aria-label="Hijos guardados"
          >
            {visibleChips.map((child) => (
              <Badge
                key={child.id}
                variant="outline"
                className="inline-flex items-center gap-gutter-xs min-h-[36px] pl-gutter-md pr-gutter-xs py-0 shrink-0 shadow-sm"
              >
                <span>
                  {child.firstName} {child.lastName} ·{" "}
                  {formatShortAge(child.ageMonths)}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveChip(child.id)}
                  aria-label={`Quitar a ${child.firstName}`}
                  className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-light-outline hover:bg-light-surface-container-high active:scale-95"
                >
                  <MaterialIcon name="close" className="text-[16px]" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* Formulario principal + Vista previa en vivo */}
        <main className="px-5 flex flex-col gap-4">
          <Card
            aria-label="Datos del hijo"
            className="p-5 flex flex-col gap-4"
          >
            {/* Nombre y Apellido */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <Label htmlFor="child-name-input">Nombre</Label>
                <Input
                  id="child-name-input"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Ej. Mateo"
                  className="px-gutter-md"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <Label htmlFor="child-lastname-input">Apellido</Label>
                <Input
                  id="child-lastname-input"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Ej. Quispe"
                  className="px-gutter-md"
                />
              </div>
            </div>

            {/* Edad exacta: Selector dual Meses | Años */}
            <Tabs
              value={ageUnit}
              onValueChange={(v) => setAgeUnit(v as "meses" | "anos")}
              className="flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  Edad exacta
                </span>
                <TabsList
                  aria-label="Unidad de edad"
                  className="p-gutter-xs gap-0"
                >
                  <TabsTrigger
                    value="meses"
                    className="min-h-[32px] px-gutter-md"
                  >
                    Meses
                  </TabsTrigger>
                  <TabsTrigger
                    value="anos"
                    className="min-h-[32px] px-gutter-md"
                  >
                    Años
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="meses" className="flex flex-col gap-gutter-sm mt-0">
                <div className="flex items-center justify-between gap-gutter-sm bg-light-surface rounded-md p-gutter-xs border border-light-outline-variant">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setExactMonths((m) => Math.max(6, m - 1))}
                    aria-label="Restar un mes"
                    className="rounded-md"
                  >
                    <MaterialIcon name="remove" className="text-[20px]" />
                  </Button>
                  <div className="flex items-baseline gap-gutter-xs">
                    <Input
                      type="number"
                      min={6}
                      max={35}
                      aria-label="Edad en meses"
                      value={exactMonths}
                      onChange={(e) =>
                        setExactMonths(
                          Math.min(
                            35,
                            Math.max(6, Number(e.target.value || 12))
                          )
                        )
                      }
                      className="w-[56px] min-h-0 h-auto text-center bg-transparent border-0 font-mono text-title-lg text-light-on-surface tabular-nums focus-visible:ring-0 p-0"
                    />
                    <span className="font-body text-body-md text-light-outline">
                      meses
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setExactMonths((m) => Math.min(35, m + 1))}
                    aria-label="Sumar un mes"
                    className="rounded-md"
                  >
                    <MaterialIcon name="add" className="text-[20px]" />
                  </Button>
                </div>

                <div className="grid grid-cols-4 gap-gutter-xs">
                  {[8, 12, 18, 24].map((presetM) => {
                    const active = exactMonths === presetM;
                    return (
                      <Button
                        key={presetM}
                        type="button"
                        variant={active ? "tint" : "surface"}
                        size="sm"
                        onClick={() => setExactMonths(presetM)}
                        className="rounded-full px-0"
                      >
                        {presetM}m
                      </Button>
                    );
                  })}
                </div>
              </TabsContent>

              <TabsContent value="anos" className="flex flex-col gap-gutter-sm mt-0">
                <div
                  className="grid grid-cols-3 gap-gutter-xs"
                  role="group"
                  aria-label="Años"
                >
                  {[
                    { yr: 1, label: "1 año" },
                    { yr: 2, label: "2 años" },
                    { yr: 3, label: "3+ años" },
                  ].map((opt) => {
                    const active = selectedYears === opt.yr;
                    return (
                      <Button
                        key={opt.yr}
                        type="button"
                        variant={active ? "tint" : "surface"}
                        size="md"
                        onClick={() => setSelectedYears(opt.yr)}
                        className={
                          active
                            ? "rounded-md border-2 border-light-primary px-0"
                            : "rounded-md px-0"
                        }
                      >
                        {opt.label}
                      </Button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-gutter-sm bg-light-surface rounded-md px-gutter-md py-gutter-xs border border-light-outline-variant min-h-[44px]">
                  <span className="font-body text-body-md text-light-outline">
                    Meses adicionales
                  </span>
                  <Select
                    value={String(extraMonths)}
                    onValueChange={(v) => setExtraMonths(Number(v))}
                  >
                    <SelectTrigger aria-label="Meses adicionales">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0 meses</SelectItem>
                      <SelectItem value="3">3 meses</SelectItem>
                      <SelectItem value="6">6 meses</SelectItem>
                      <SelectItem value="9">9 meses</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>
            </Tabs>

            {/* Suplemento de hierro */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                ¿Toma gotas o jarabe de hierro?
              </span>
              <div
                className="grid grid-cols-2 gap-gutter-sm"
                role="group"
                aria-label="Suplemento de hierro"
              >
                <Button
                  type="button"
                  variant={hasSupplement ? "tint" : "surface"}
                  size="md"
                  onClick={() => setHasSupplement(true)}
                  className="rounded-full"
                >
                  Sí, actualmente
                </Button>
                <Button
                  type="button"
                  variant={!hasSupplement ? "tint" : "surface"}
                  size="md"
                  onClick={() => setHasSupplement(false)}
                  className="rounded-full"
                >
                  No por ahora
                </Button>
              </div>
            </div>
          </Card>

          {/* Tarjeta de vista previa en vivo (#FDF2F0) */}
          <Card
            aria-live="polite"
            className="bg-light-card-hemo p-gutter-md border-light-error-border/60 shadow-none flex items-center gap-gutter-md"
          >
            <svg
              className="w-[44px] h-[44px] -rotate-90 shrink-0"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r="18"
                fill="none"
                stroke="#F0EAE6"
                strokeWidth="5"
              />
              <circle
                cx="24"
                cy="24"
                r="18"
                fill="none"
                stroke="#C81E1E"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="113"
                strokeDashoffset="28"
              />
            </svg>
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              Meta para <strong className="font-semibold">{fullName}</strong> (
              {ageLabel}):{" "}
              <strong className="font-semibold text-light-primary tabular-nums">
                {goalMg} mg/día
              </strong>{" "}
              · {suppText}
            </p>
          </Card>
        </main>
      </div>

      {/* Acciones fijas inferiores */}
      <footer className="px-page-margin py-gutter-lg flex flex-col gap-gutter-sm">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={handleSaveAndAddAnother}
          disabled={!firstName.trim()}
          className="w-full"
        >
          <span>+ Guardar y agregar otro hijo</span>
        </Button>

        <Button
          type="button"
          onClick={handleStart}
          disabled={!firstName.trim() && childrenProfiles.length === 0}
          className="w-full shadow-[0_4px_16px_rgba(200,30,30,0.22)]"
        >
          <span>Comenzar</span>
        </Button>
      </footer>
    </div>
  );
}
