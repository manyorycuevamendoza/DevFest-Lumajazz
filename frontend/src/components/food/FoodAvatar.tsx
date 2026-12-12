"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { lookupCatalogFood } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface FoodAvatarProps {
  src?: string | null;
  foodName: string;
  category?: string;
  foodId?: string;
  size?: "sm" | "md" | "lg" | "hero";
  className?: string;
}

export function FoodAvatar({
  src,
  foodName,
  category,
  foodId,
  size = "sm",
  className,
}: FoodAvatarProps) {
  const meta = lookupCatalogFood({ food_id: foodId, name: foodName, category });
  const resolvedSrc = src || meta?.imageUrl;

  const sizeClass =
    size === "hero"
      ? "w-full h-[200px] rounded-lg"
      : size === "lg"
      ? "size-[52px] rounded-full"
      : size === "md"
      ? "size-[48px] rounded-full"
      : "size-[44px] rounded-full";

  const toneClass =
    meta?.role === "vitamina_c"
      ? "bg-light-card-potenciador text-light-optimal"
      : meta?.role === "lacteo" || category === "lacteo"
      ? "bg-light-card-no-hemo text-light-secondary"
      : "bg-light-card-hemo text-primary";

  return (
    <Avatar className={cn(sizeClass, "shrink-0", className)}>
      {resolvedSrc && (
        <AvatarImage src={resolvedSrc} alt={foodName} className="object-cover" />
      )}
      <AvatarFallback className={cn(toneClass, size === "hero" && "rounded-lg")}>
        <MaterialIcon
          name={meta?.iconName || "restaurant"}
          className={size === "hero" ? "text-[48px]" : "text-[22px]"}
        />
      </AvatarFallback>
    </Avatar>
  );
}
