"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAppState } from "@/lib/store";
import {
  formatChildAge,
  getChildDailyGoalMg,
  getInitials,
} from "@/lib/constants";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function ProfilesPage() {
  const router = useRouter();
  const { childrenProfiles, activeChild, setActiveChild, logout } =
    useAppState();

  // Igual que el diseño: seleccionar un perfil solo cambia el perfil activo en esta pantalla
  const handleSelectProfile = (id: string) => {
    setActiveChild(id);
  };

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col animate-enter">
      {/* Cabecera limpia */}
      <header className="bg-background px-5 pt-6 pb-4 flex flex-col gap-1">
        <h1 className="font-headline text-headline-md text-foreground">
          Perfiles
        </h1>
        <p className="font-body text-body-md text-muted-foreground text-pretty">
          Elige el perfil activo para ver su resumen e historial
        </p>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 pt-2 pb-[112px] flex flex-col justify-between gap-5">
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
                onClick={() => handleSelectProfile(child.id)}
                className="w-full text-left active:scale-95 transition-transform duration-state-change"
              >
                <Card
                  className={cn(
                    "rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)]",
                    isActive
                      ? "bg-accent border-2 border-primary"
                      : "bg-card hover:bg-secondary"
                  )}
                >
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="size-[48px] shrink-0">
                        <AvatarFallback
                          className={cn(
                            "font-label text-title-md",
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-foreground"
                          )}
                        >
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <h2 className="font-title text-title-md text-foreground truncate">
                          {fullName}
                        </h2>
                        <span className="font-body text-body-md text-muted-foreground">
                          {formatChildAge(child.ageMonths)} ·{" "}
                          {child.hasSupplement
                            ? "Suplemento activo"
                            : "Sin suplemento"}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-label-sm tabular-nums",
                            isActive ? "text-primary" : "text-muted-foreground"
                          )}
                        >
                          Meta: {goalMg} mg/día
                        </span>
                      </div>
                    </div>

                    {isActive && (
                      <Badge className="px-3 py-1 rounded-full font-label text-label-sm shrink-0 shadow-none">
                        Activo
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </section>

        {/* Botón inferior "+ Agregar hijo" */}
        <div className="pt-2 flex flex-col gap-gutter-sm">
          <Button
            asChild
            className="w-full min-h-[48px] rounded-full font-label text-label-lg shadow-[0_4px_16px_rgba(200,30,30,0.22)] gap-2 active:scale-95"
          >
            <Link href="/onboarding">
              <MaterialIcon name="add" className="text-[20px]" />
              <span>Agregar hijo</span>
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              void logout();
              router.push("/");
            }}
            className="w-full min-h-[44px] rounded-full text-light-outline font-label text-label-md"
          >
            Cerrar sesión
          </Button>
        </div>
      </main>
    </div>
  );
}
