"use client";

import React from "react";
import { AlertTriangle, X } from "lucide-react";
import type { ConflictItem } from "@/lib/api";

interface ConflictBannerProps {
  conflict: ConflictItem;
  onDismiss?: () => void;
}

export function ConflictBanner({ conflict, onDismiss }: ConflictBannerProps) {
  const isHigh = conflict.severidad === "alta";

  return (
    <div
      role="alert"
      className="rounded-r-md border-l-[3px] border-warn bg-[rgba(217,119,6,0.08)] px-4 py-3 text-ink"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="w-5 h-5 text-warn shrink-0 mt-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-ink">
            {isHigh ? "Conflicto de horario detectado" : "Sugerencia de horario"}
          </p>
          <p className="text-[14px] text-ink mt-1">{conflict.mensaje}</p>
          <p className="text-[13px] text-muted mt-1">
            💡 {conflict.recomendacion}
          </p>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Entendido, ocultar alerta"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-sm text-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
