"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Camera, Utensils, ClipboardList } from "lucide-react";
import { useAppState } from "@/lib/store";

const NAV_ITEMS = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/capture", label: "Registrar", icon: Camera },
  { href: "/recipes", label: "Recetas", icon: Utensils },
  { href: "/history", label: "Historial", icon: ClipboardList },
];

export function ActionBar() {
  const pathname = usePathname();
  const { sessionMode } = useAppState();

  if (sessionMode === "guest") return null;

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 inset-x-0 z-40 h-16 bg-g-main border-t border-[rgba(26,31,28,0.12)]"
    >
      <div className="max-w-[480px] mx-auto h-full px-3 grid grid-cols-4 gap-1">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-sm min-h-[44px] text-[13px] font-medium transition-colors ${
                active
                  ? "text-action"
                  : "text-muted hover:text-ink"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
