"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAppState } from "@/lib/store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const NAV_TABS = [
  { href: "/", label: "Resumen", icon: "monitoring" },
  { href: "/capture", label: "Capturar", icon: "photo_camera" },
  { href: "/history", label: "Historial", icon: "history" },
  { href: "/profiles", label: "Perfiles", icon: "group" },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { ready, sessionMode } = useAppState();

  if (!ready || sessionMode === "guest") return null;

  let activeIndex = -1;
  if (pathname === "/" || pathname === "") {
    activeIndex = 0;
  } else if (pathname.startsWith("/capture")) {
    activeIndex = 1;
  } else if (pathname.startsWith("/history")) {
    activeIndex = 2;
  } else if (pathname.startsWith("/profiles")) {
    activeIndex = 3;
  }

  // Pantallas sin barra inferior (/login, /onboarding, /detail, /result)
  if (activeIndex === -1) return null;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-30 bg-card border-t border-border px-gutter-sm py-gutter-sm shadow-[0_-4px_16px_rgba(28,25,23,0.05)]"
    >
      <div className="relative grid grid-cols-4 items-center">
        {/* Indicador deslizante que se mueve a la sección activa */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 w-1/4 h-[32px] flex items-center justify-center pointer-events-none transition-transform duration-300 ease-surface-enter"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        >
          <span className="w-[48px] h-[32px] rounded-full bg-primary shadow-[0_2px_10px_rgba(200,30,30,0.28)]" />
        </div>

        {NAV_TABS.map((tab, idx) => {
          const isActive = idx === activeIndex;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className="min-h-[48px] flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-transform duration-state-change"
            >
              <span className="relative z-10 w-[48px] h-[32px] flex items-center justify-center">
                <MaterialIcon
                  name={tab.icon}
                  filled={isActive}
                  className={cn(
                    "text-[21px] transition-colors duration-200",
                    isActive
                      ? "text-primary-foreground"
                      : "text-light-outline hover:text-primary"
                  )}
                />
              </span>
              <span
                className={cn(
                  "font-label text-label-sm transition-colors duration-200",
                  isActive ? "text-primary font-semibold" : "text-light-outline"
                )}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
