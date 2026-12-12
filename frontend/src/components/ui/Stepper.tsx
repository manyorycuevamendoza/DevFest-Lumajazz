"use client";

import React from "react";

interface StepperProps {
  value: number;
  unit: string;
  step?: number;
  min?: number;
  max?: number;
  label: string;
  onChange: (next: number) => void;
}

export function Stepper({
  value,
  unit,
  step = 10,
  min = 5,
  max = 1000,
  label,
  onChange,
}: StepperProps) {
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - step))}
        aria-label={`Disminuir cantidad de ${label}`}
        className="w-11 h-11 rounded-sm bg-white border border-[rgba(26,31,28,0.12)] text-ink text-[18px] font-medium inline-flex items-center justify-center active:scale-95"
      >
        −
      </button>
      <span className="font-mono-num text-[16px] font-semibold min-w-[80px] text-center text-ink">
        {value} {unit}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + step))}
        aria-label={`Aumentar cantidad de ${label}`}
        className="w-11 h-11 rounded-sm bg-white border border-[rgba(26,31,28,0.12)] text-ink text-[18px] font-medium inline-flex items-center justify-center active:scale-95"
      >
        +
      </button>
    </div>
  );
}
