"use client";

import React from "react";
import { Check } from "lucide-react";

interface ApplianceToggleProps {
  id: string;
  label: string;
  emoji: string;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function ApplianceToggle({
  id,
  label,
  emoji,
  selected,
  onToggle,
}: ApplianceToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(id)}
      aria-pressed={selected}
      className={`relative h-[100px] w-full rounded-lg p-3 flex flex-col items-center justify-center gap-1.5 transition-all duration-150 active:scale-95 ${
        selected
          ? "bg-[rgba(45,158,107,0.08)] border-2 border-action"
          : "bg-g-alt border-2 border-transparent hover:border-[rgba(26,31,28,0.12)]"
      }`}
    >
      {selected && (
        <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-action text-white inline-flex items-center justify-center">
          <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
      )}
      <span className="text-[30px] leading-none" aria-hidden="true">
        {emoji}
      </span>
      <span className="text-[13px] font-medium text-ink leading-tight text-center">
        {label}
      </span>
    </button>
  );
}
