"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Resumen",
    icon: "monitoring",
    isActive: (path: string) => path === "/",
  },
  {
    href: "/capture",
    label: "Capturar",
    icon: "photo_camera",
    isActive: (path: string) => path === "/capture",
  },
  {
    href: "/history",
    label: "Historial",
    icon: "history",
    isActive: (path: string) =>
      path === "/history" || path === "/detail" || path === "/result",
  },
  {
    href: "/profiles",
    label: "Perfiles",
    icon: "group",
    isActive: (path: string) =>
      path === "/profiles" || path === "/onboarding",
  },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const normalizedPath = (pathname || "/").replace(/\/+$/, "") || "/";

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[390px] z-40 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-sm pt-gutter-sm pb-[calc(8px+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(28,25,23,0.05)]"
    >
      <div className="grid grid-cols-4 items-center">
        {NAV_ITEMS.map((item) => {
          const active = item.isActive(normalizedPath);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="group min-h-[48px] flex flex-col items-center justify-center gap-gutter-xs active:scale-95 transition-transform duration-state-change"
            >
              <span
                className={cn(
                  "w-[44px] h-[32px] rounded-full flex items-center justify-center transition-colors duration-state-change",
                  active
                    ? "bg-light-primary text-light-on-primary shadow-sm"
                    : "bg-transparent text-light-outline group-hover:bg-light-surface-container-high group-hover:text-light-primary"
                )}
              >
                <MaterialIcon
                  name={item.icon}
                  className="text-[20px]"
                  filled={active}
                />
              </span>
              <span
                className={cn(
                  "font-label text-label-sm transition-colors duration-state-change",
                  active
                    ? "text-light-primary"
                    : "text-light-outline group-hover:text-light-primary"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
