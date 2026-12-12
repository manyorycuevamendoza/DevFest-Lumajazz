"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAppState } from "@/lib/store";
import {
  formatChildAge,
  formatShortAge,
  getChildDailyGoalMg,
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function OnboardingPage() {
  const router = useRouter();
  const {
    childrenProfiles,
    addChildProfile,
    removeChildProfile,
    completeOnboarding,
  } = useAppState();

  const [firstName, setFirstName] = useState("Mateo");
  const [lastName, setLastName] = useState("Quispe");
  const [ageUnit, setAgeUnit] = useState<"meses" | "anos">("anos");
  const [exactMonths, setExactMonths] = useState(18);
  const [selectedYears, setSelectedYears] = useState(1);
  const [extraMonths, setExtraMonths] = useState(6);
  const [hasSupplement, setHasSupplement] = useState(true);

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
    addChildProfile(
      {
        firstName: firstName.trim() || "Hijo",
        lastName: lastName.trim(),
        ageMonths: computedTotalMonths,
        hasSupplement,
      },
      false
    );
    setFirstName("");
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

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col justify-between animate-enter">
      <div className="flex flex-col gap-gutter-md">
        {/* Cabecera cálida (#FDF2F0 -> #FAF7F5) */}
        <header className="bg-gradient-to-b from-light-card-hemo to-background px-5 pt-3 pb-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              aria-label="Volver"
              className="size-[44px] rounded-full hover:bg-card active:scale-95"
            >
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </Button>
            <div className="size-[44px] rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
              <MaterialIcon
                name="child_care"
                filled
                className="text-[22px]"
              />
            </div>
            <div className="w-[44px]" aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-1 text-center px-2">
            <h1 className="font-headline text-headline-md text-foreground text-balance">
              Configuremos el perfil de tu hijo
            </h1>
            <p className="font-body text-body-md text-muted-foreground text-pretty">
              Calculamos la meta diaria de hierro y los horarios seguros según su edad.
            </p>
          </div>
        </header>

        {/* Fila de hijos agregados */}
        <div
          className="px-5 flex items-center gap-2 overflow-x-auto"
          aria-label="Hijos guardados"
        >
          {childrenProfiles.map((child) => (
            <Badge
              key={child.id}
              variant="outline"
              className="min-h-[36px] pl-gutter-md pr-gutter-xs rounded-full bg-card font-label text-label-sm shrink-0 shadow-sm gap-gutter-xs"
            >
              <span>
                {child.firstName} {child.lastName} ·{" "}
                {formatShortAge(child.ageMonths)}
              </span>
              {childrenProfiles.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeChildProfile(child.id)}
                  aria-label={`Quitar a ${child.firstName}`}
                  className="size-[28px] rounded-full flex items-center justify-center text-light-outline hover:bg-secondary active:scale-95"
                >
                  <MaterialIcon name="close" className="text-[16px]" />
                </button>
              )}
            </Badge>
          ))}
        </div>

        {/* Formulario principal + Vista previa en vivo */}
        <main className="px-5 flex flex-col gap-4">
          <Card className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]">
            <CardContent className="p-5 flex flex-col gap-4">
              {/* Nombre y Apellido */}
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <Label
                    htmlFor="child-first-name"
                    className="font-label text-label-md"
                  >
                    Nombre
                  </Label>
                  <Input
                    id="child-first-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ej. Mateo"
                    className="min-h-[48px] px-gutter-md rounded-md bg-background font-body text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <Label
                    htmlFor="child-last-name"
                    className="font-label text-label-md"
                  >
                    Apellido
                  </Label>
                  <Input
                    id="child-last-name"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Ej. Quispe"
                    className="min-h-[48px] px-gutter-md rounded-md bg-background font-body text-body-md"
                  />
                </div>
              </div>

              {/* Edad exacta con shadcn Tabs */}
              <Tabs
                value={ageUnit}
                onValueChange={(v) => setAgeUnit(v as "meses" | "anos")}
                className="flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-foreground">
                    Edad exacta
                  </span>
                  <TabsList className="h-auto p-gutter-xs rounded-full bg-secondary border border-border">
                    <TabsTrigger
                      value="meses"
                      className="min-h-[32px] px-gutter-md rounded-full font-label text-label-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                    >
                      Meses
                    </TabsTrigger>
                    <TabsTrigger
                      value="anos"
                      className="min-h-[32px] px-gutter-md rounded-full font-label text-label-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                    >
                      Años
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="meses" className="mt-0 flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm bg-background rounded-md p-gutter-xs border border-border">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setExactMonths((m) => Math.max(6, m - 1))}
                      aria-label="Restar un mes"
                      className="size-[44px] rounded-md bg-card"
                    >
                      <MaterialIcon name="remove" className="text-[20px]" />
                    </Button>
                    <div className="flex items-baseline gap-gutter-xs">
                      <input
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
                        className="w-[56px] text-center bg-transparent border-0 font-mono text-title-lg text-foreground tabular-nums focus:outline-none p-0"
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
                      className="size-[44px] rounded-md bg-card"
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
                          variant="outline"
                          onClick={() => setExactMonths(presetM)}
                          className={cn(
                            "min-h-[36px] rounded-full font-label text-label-sm active:scale-95",
                            active
                              ? "bg-accent border-primary text-accent-foreground hover:bg-accent"
                              : "bg-background"
                          )}
                        >
                          {presetM}m
                        </Button>
                      );
                    })}
                  </div>
                </TabsContent>

                <TabsContent value="anos" className="mt-0 flex flex-col gap-gutter-sm">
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
                          variant="outline"
                          onClick={() => setSelectedYears(opt.yr)}
                          className={cn(
                            "min-h-[44px] rounded-md font-label text-label-md active:scale-95",
                            active
                              ? "bg-accent border-2 border-primary text-accent-foreground hover:bg-accent"
                              : "bg-background"
                          )}
                        >
                          {opt.label}
                        </Button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm bg-background rounded-md px-gutter-md py-gutter-xs border border-border min-h-[44px]">
                    <span className="font-body text-body-md text-light-outline">
                      Meses adicionales
                    </span>
                    <Select
                      value={String(extraMonths)}
                      onValueChange={(v) => setExtraMonths(Number(v))}
                    >
                      <SelectTrigger className="w-[130px] border-0 bg-transparent shadow-none font-mono text-mono-md tabular-nums focus:ring-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="0">0 meses</SelectItem>
                          <SelectItem value="3">3 meses</SelectItem>
                          <SelectItem value="6">6 meses</SelectItem>
                          <SelectItem value="9">9 meses</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Suplemento de hierro */}
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-foreground">
                  ¿Toma gotas o jarabe de hierro?
                </span>
                <div
                  className="grid grid-cols-2 gap-gutter-sm"
                  role="group"
                  aria-label="Suplemento de hierro"
                >
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setHasSupplement(true)}
                    className={cn(
                      "min-h-[44px] px-gutter-md rounded-full font-label text-label-md active:scale-95",
                      hasSupplement
                        ? "bg-accent border-primary text-accent-foreground hover:bg-accent"
                        : "bg-background"
                    )}
                  >
                    Sí, actualmente
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setHasSupplement(false)}
                    className={cn(
                      "min-h-[44px] px-gutter-md rounded-full font-label text-label-md active:scale-95",
                      !hasSupplement
                        ? "bg-accent border-primary text-accent-foreground hover:bg-accent"
                        : "bg-background"
                    )}
                  >
                    No por ahora
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tarjeta de vista previa en vivo */}
          <Card
            aria-live="polite"
            className="bg-light-card-hemo rounded-lg border-light-error-border/60 shadow-none"
          >
            <CardContent className="p-gutter-md flex items-center gap-gutter-md">
              <svg
                className="size-[44px] -rotate-90 shrink-0"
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
              <p className="font-body text-body-md text-foreground text-pretty">
                Meta para <strong className="font-semibold">{fullName}</strong> (
                {ageLabel}):{" "}
                <strong className="font-semibold text-primary tabular-nums">
                  {goalMg} mg/día
                </strong>{" "}
                · {suppText}
              </p>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* Acciones fijas inferiores */}
      <footer className="px-page-margin py-gutter-lg flex flex-col gap-gutter-sm">
        <Button
          type="button"
          variant="outline"
          onClick={handleSaveAndAddAnother}
          className="w-full min-h-[44px] rounded-full bg-card font-label text-label-md active:scale-95"
        >
          + Guardar y agregar otro hijo
        </Button>

        <Button
          type="button"
          onClick={handleStart}
          className="w-full min-h-[48px] rounded-full font-label text-label-lg shadow-[0_4px_16px_rgba(200,30,30,0.22)] active:scale-95"
        >
          Comenzar
        </Button>
      </footer>
    </div>
  );
}
