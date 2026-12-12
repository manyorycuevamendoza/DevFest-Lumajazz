"use client";

import React from "react";
import Link from "next/link";
import { User, LogOut } from "lucide-react";
import { useAppState } from "@/lib/store";

export function Header() {
  const { sessionMode, profile, logout } = useAppState();

  return (
    <header className="sticky top-0 z-40 h-14 bg-g-dark text-white border-b border-white/10">
      <div className="max-w-[480px] mx-auto h-full px-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-[18px] font-bold tracking-tight text-white"
        >
          <span aria-hidden="true">🩸</span>
          <span>IronCoach</span>
        </Link>

        {sessionMode !== "guest" ? (
          <div className="flex items-center gap-2">
            <Link
              href="/onboarding/profile"
              aria-label="Configurar perfil del niño"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-sm text-[13px] font-medium text-white/90 hover:bg-white/10"
            >
              <User className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>{profile.childName}</span>
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Cerrar sesión"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-sm text-white/80 hover:bg-white/10"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="text-[13px] text-white/80">Perú · 6–35 meses</span>
        )}
      </div>
    </header>
  );
}
