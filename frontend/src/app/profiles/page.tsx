"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import {
  formatChildAge,
  getChildDailyGoalMg,
  getInitials,
} from "@/lib/constants";
import { BottomNav } from "@/components/layout/BottomNav";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ProfilesPage() {
  const router = useRouter();
  const { childrenProfiles, activeChild, setActiveChild, logout } =
    useAppState();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <>
      <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col">
      {/* Cabecera limpia: Título Perfiles + subtítulo */}
      <header className="bg-light-surface px-5 pt-6 pb-4 flex flex-col gap-1">
        <h1 className="font-headline text-headline-md text-light-on-surface">
          Perfiles
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Elige el perfil activo para ver su resumen e historial
        </p>
      </header>

      {/* Main Content: Lista vertical de hijos */}
      <main className="flex-1 px-5 pt-2 pb-[112px] flex flex-col justify-between gap-5 animate-enter">
        <section className="flex flex-col gap-4" aria-label="Perfiles de hijos">
          {childrenProfiles.map((child) => {
            const isActive = child.id === activeChild.id;
            const initials = getInitials(child.firstName, child.lastName);
            const fullName = child.lastName
              ? `${child.firstName} ${child.lastName}`
              : child.firstName;
            const goalMg = getChildDailyGoalMg(child.ageMonths).toFixed(1);

            return (
              <button
                key={child.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveChild(child.id)}
                className="w-full text-left active:scale-95 transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg"
              >
                <Card
                  className={`p-4 flex items-center justify-between gap-3 ${
                    isActive
                      ? "bg-light-primary-tint border-2 border-light-primary"
                      : "bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-high"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-[48px] h-[48px]">
                      <AvatarFallback
                        className={`font-label text-title-md ${
                          isActive
                            ? "bg-light-primary text-light-on-primary"
                            : "bg-light-surface-container-high text-light-on-surface"
                        }`}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <h2 className="font-title text-title-md text-light-on-surface truncate">
                        {fullName}
                      </h2>
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        {formatChildAge(child.ageMonths)} ·{" "}
                        {child.hasSupplement
                          ? "Suplemento activo"
                          : "Sin suplemento"}
                      </span>
                      <span
                        className={`font-mono text-label-sm tabular-nums ${
                          isActive
                            ? "text-light-primary"
                            : "text-light-on-surface-variant"
                        }`}
                      >
                        Meta: {goalMg} mg/día
                      </span>
                    </div>
                  </div>

                  {isActive && <Badge variant="primary">Activo</Badge>}
                </Card>
              </button>
            );
          })}
        </section>

        {/* Botón inferior "+ Agregar hijo" y "Cerrar sesión" */}
        <div className="pt-2 flex flex-col gap-gutter-sm">
          <Button
            asChild
            className="w-full shadow-[0_4px_16px_rgba(200,30,30,0.22)] gap-2"
          >
            <Link href="/onboarding">
              <MaterialIcon name="add" className="text-[20px]" />
              <span>Agregar hijo</span>
            </Link>
          </Button>

          <Button
            type="button"
            variant="destructiveGhost"
            size="md"
            onClick={() => void handleLogout()}
            className="w-full gap-gutter-xs"
          >
            <MaterialIcon name="logout" className="text-[18px]" />
            <span>Cerrar sesión</span>
          </Button>
        </div>
      </main>
    </div>

    <BottomNav />
    </>
  );
}
