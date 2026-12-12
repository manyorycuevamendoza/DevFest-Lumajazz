"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import {
  formatChildAge,
  formatShortAge,
  getChildDailyGoalMg,
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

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
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col justify-between animate-enter">
      <div className="flex flex-col gap-gutter-md">
        {/* Cabecera cálida (#FDF2F0 -> #FAF7F5) */}
        <header className="bg-gradient-to-b from-light-card-hemo to-light-surface px-5 pt-3 pb-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Link
              href="/profiles"
              aria-label="Volver"
              className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-full text-light-on-surface hover:bg-light-surface-container-lowest active:scale-95 transition-transform duration-state-change"
            >
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </Link>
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
        <div
          className="px-5 flex items-center gap-2 overflow-x-auto"
          aria-label="Hijos guardados"
        >
          {childrenProfiles.map((child) => (
            <span
              key={child.id}
              className="inline-flex items-center gap-gutter-xs min-h-[36px] pl-gutter-md pr-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm shrink-0 shadow-sm"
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
                  className="w-[28px] h-[28px] rounded-full flex items-center justify-center text-light-outline hover:bg-light-surface-container-high active:scale-95"
                >
                  <MaterialIcon name="close" className="text-[16px]" />
                </button>
              )}
            </span>
          ))}
        </div>

        {/* Formulario principal + Vista previa en vivo */}
        <main className="px-5 flex flex-col gap-4">
          <section
            aria-label="Datos del hijo"
            className="bg-light-surface-container-lowest rounded-lg p-5 shadow-[0_4px_16px_rgba(28,25,23,0.05)] border border-light-outline-variant flex flex-col gap-4"
          >
            {/* Nombre y Apellido */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Nombre
                </span>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Ej. Mateo"
                  className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Apellido
                </span>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Ej. Quispe"
                  className="w-full min-h-[48px] px-gutter-md rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </label>
            </div>

            {/* Edad exacta: Selector dual Meses | Años */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  Edad exacta
                </span>
                <div
                  className="inline-flex p-gutter-xs rounded-full bg-light-surface-container-high border border-light-outline-variant"
                  role="tablist"
                  aria-label="Unidad de edad"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={ageUnit === "meses"}
                    onClick={() => setAgeUnit("meses")}
                    className={`min-h-[32px] px-gutter-md rounded-full font-label text-label-sm transition-colors duration-state-change active:scale-95 ${
                      ageUnit === "meses"
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant"
                    }`}
                  >
                    Meses
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={ageUnit === "anos"}
                    onClick={() => setAgeUnit("anos")}
                    className={`min-h-[32px] px-gutter-md rounded-full font-label text-label-sm transition-colors duration-state-change active:scale-95 ${
                      ageUnit === "anos"
                        ? "bg-light-primary text-light-on-primary"
                        : "text-light-on-surface-variant"
                    }`}
                  >
                    Años
                  </button>
                </div>
              </div>

              {ageUnit === "meses" ? (
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm bg-light-surface rounded-md p-gutter-xs border border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() =>
                        setExactMonths((m) => Math.max(6, m - 1))
                      }
                      aria-label="Restar un mes"
                      className="w-[44px] h-[44px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center active:scale-95"
                    >
                      <MaterialIcon name="remove" className="text-[20px]" />
                    </button>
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
                        className="w-[56px] text-center bg-transparent border-0 font-mono text-title-lg text-light-on-surface tabular-nums focus:ring-0 p-0"
                      />
                      <span className="font-body text-body-md text-light-outline">
                        meses
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setExactMonths((m) => Math.min(35, m + 1))
                      }
                      aria-label="Sumar un mes"
                      className="w-[44px] h-[44px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center active:scale-95"
                    >
                      <MaterialIcon name="add" className="text-[20px]" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-gutter-xs">
                    {[8, 12, 18, 24].map((presetM) => {
                      const active = exactMonths === presetM;
                      return (
                        <button
                          key={presetM}
                          type="button"
                          onClick={() => setExactMonths(presetM)}
                          className={`min-h-[36px] rounded-full font-label text-label-sm active:scale-95 ${
                            active
                              ? "bg-light-primary-tint border border-light-primary text-light-on-primary-tint"
                              : "bg-light-surface border border-light-outline-variant text-light-on-surface"
                          }`}
                        >
                          {presetM}m
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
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
                        <button
                          key={opt.yr}
                          type="button"
                          onClick={() => setSelectedYears(opt.yr)}
                          className={`min-h-[44px] rounded-md font-label text-label-md active:scale-95 ${
                            active
                              ? "bg-light-primary-tint border-2 border-light-primary text-light-on-primary-tint"
                              : "bg-light-surface border border-light-outline-variant text-light-on-surface"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center justify-between gap-gutter-sm bg-light-surface rounded-md px-gutter-md py-gutter-xs border border-light-outline-variant min-h-[44px]">
                    <span className="font-body text-body-md text-light-outline">
                      Meses adicionales
                    </span>
                    <select
                      value={extraMonths}
                      onChange={(e) => setExtraMonths(Number(e.target.value))}
                      className="bg-transparent border-0 font-mono text-mono-md text-light-on-surface tabular-nums focus:ring-0 py-1 pr-6"
                    >
                      <option value={0}>0 meses</option>
                      <option value={3}>3 meses</option>
                      <option value={6}>6 meses</option>
                      <option value={9}>9 meses</option>
                    </select>
                  </label>
                </div>
              )}
            </div>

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
                <button
                  type="button"
                  onClick={() => setHasSupplement(true)}
                  className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md transition-colors duration-state-change active:scale-95 ${
                    hasSupplement
                      ? "bg-light-primary-tint border border-light-primary text-light-on-primary-tint"
                      : "bg-light-surface border border-light-outline-variant text-light-on-surface"
                  }`}
                >
                  Sí, actualmente
                </button>
                <button
                  type="button"
                  onClick={() => setHasSupplement(false)}
                  className={`min-h-[44px] px-gutter-md rounded-full font-label text-label-md transition-colors duration-state-change active:scale-95 ${
                    !hasSupplement
                      ? "bg-light-primary-tint border border-light-primary text-light-on-primary-tint"
                      : "bg-light-surface border border-light-outline-variant text-light-on-surface"
                  }`}
                >
                  No por ahora
                </button>
              </div>
            </div>
          </section>

          {/* Tarjeta de vista previa en vivo (#FDF2F0) */}
          <section
            aria-live="polite"
            className="bg-light-card-hemo rounded-lg p-gutter-md border border-light-error-border/60 flex items-center gap-gutter-md"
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
          </section>
        </main>
      </div>

      {/* Acciones fijas inferiores */}
      <footer className="px-page-margin py-gutter-lg flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={handleSaveAndAddAnother}
          className="w-full inline-flex items-center justify-center min-h-[44px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-high transition-colors duration-state-change active:scale-95"
        >
          <span>+ Guardar y agregar otro hijo</span>
        </button>

        <button
          type="button"
          onClick={handleStart}
          className="w-full inline-flex items-center justify-center min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-[0_4px_16px_rgba(200,30,30,0.22)] hover:bg-light-primary-container transition-colors duration-state-change active:scale-95"
        >
          <span>Comenzar</span>
        </button>
      </footer>
    </div>
  );
}
