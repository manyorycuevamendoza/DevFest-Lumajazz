import React from "react";

interface CardProps {
  children: React.ReactNode;
  variant?: "alt" | "elevated";
  className?: string;
}

export function Card({ children, variant = "alt", className = "" }: CardProps) {
  const base =
    variant === "elevated"
      ? "rounded-[20px] bg-white border border-[rgba(26,31,28,0.12)] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
      : "rounded-lg bg-g-alt p-4";

  return <div className={`${base} ${className}`.trim()}>{children}</div>;
}
