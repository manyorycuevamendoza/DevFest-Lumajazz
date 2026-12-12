"use client";

import React from "react";

interface IronMeterProps {
  value: number;
  target: number;
  label?: string;
}

export function IronMeter({
  value,
  target,
  label = "Hierro absorbible de hoy",
}: IronMeterProps) {
  const safeTarget = Math.max(target, 0.1);
  const rawPct = Math.round((value / safeTarget) * 100);
  const fillWidth = Math.min(rawPct, 100);

  let fillColor = "bg-danger";
  let statusText = "Por reforzar";
  if (rawPct >= 70) {
    fillColor = "bg-action";
    statusText = rawPct >= 100 ? "Requerimiento cubierto" : "Buen avance";
  } else if (rawPct >= 40) {
    fillColor = "bg-warn";
    statusText = "En progreso";
  }

  return (
    <div className="rounded-[20px] bg-white border border-[rgba(26,31,28,0.12)] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-[14px] font-medium text-muted">{label}</span>
        <span className="text-[13px] font-medium text-ink px-2.5 py-0.5 rounded-full bg-g-alt">
          {statusText}
        </span>
      </div>

      <div className="flex items-baseline gap-2 mb-3">
        <span className="font-mono-num text-[32px] font-bold text-ink leading-none">
          {value.toFixed(2)}
        </span>
        <span className="font-mono-num text-[16px] text-muted">
          / {safeTarget.toFixed(1)} mg
        </span>
        <span className="ml-auto font-mono-num text-[15px] font-semibold text-ink">
          {rawPct}%
        </span>
      </div>

      <div
        className="w-full h-2.5 rounded-full bg-g-alt overflow-hidden"
        role="progressbar"
        aria-valuenow={fillWidth}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${fillColor}`}
          style={{ width: `${fillWidth}%` }}
        />
      </div>
    </div>
  );
}
