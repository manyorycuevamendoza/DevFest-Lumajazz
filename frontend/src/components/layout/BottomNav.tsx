"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export function BottomNav() {
  const pathname = usePathname();

  const isDashboard = pathname === "/" || pathname === "";
  const isCapture = pathname.startsWith("/capture");
  const isHistory = pathname.startsWith("/history");
  const isProfiles = pathname.startsWith("/profiles");

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-sm py-gutter-sm shadow-[0_-4px_16px_rgba(28,25,23,0.05)]"
    >
      <div className="grid grid-cols-4 items-end">
        <Link
          href="/"
          aria-current={isDashboard ? "page" : undefined}
          className={cn(
            "min-h-[48px] flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-transform duration-state-change",
            isDashboard
              ? "text-light-primary"
              : "text-light-outline hover:text-light-primary"
          )}
        >
          <MaterialIcon
            name="monitoring"
            className="text-[22px]"
            filled={isDashboard}
          />
          <span className="font-label text-label-sm">Resumen</span>
        </Link>

        <Link
          href="/capture"
          aria-current={isCapture ? "page" : undefined}
          className={cn(
            "min-h-[48px] flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-transform duration-state-change",
            isCapture
              ? "text-light-primary"
              : "text-light-outline hover:text-light-primary"
          )}
        >
          <span className="w-[44px] h-[32px] rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm hover:bg-light-primary-container transition-colors duration-state-change">
            <MaterialIcon
              name="photo_camera"
              className="text-[20px]"
              filled={isCapture}
            />
          </span>
          <span
            className={cn(
              "font-label text-label-sm",
              isCapture ? "text-light-primary" : "text-light-outline"
            )}
          >
            Capturar
          </span>
        </Link>

        <Link
          href="/history"
          aria-current={isHistory ? "page" : undefined}
          className={cn(
            "min-h-[48px] flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-transform duration-state-change",
            isHistory
              ? "text-light-primary"
              : "text-light-outline hover:text-light-primary"
          )}
        >
          <MaterialIcon
            name="history"
            className="text-[22px]"
            filled={isHistory}
          />
          <span className="font-label text-label-sm">Historial</span>
        </Link>

        <Link
          href="/profiles"
          aria-current={isProfiles ? "page" : undefined}
          className={cn(
            "min-h-[48px] flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-transform duration-state-change",
            isProfiles
              ? "text-light-primary"
              : "text-light-outline hover:text-light-primary"
          )}
        >
          <MaterialIcon
            name="group"
            className="text-[22px]"
            filled={isProfiles}
          />
          <span className="font-label text-label-sm">Perfiles</span>
        </Link>
      </div>
    </nav>
  );
}
