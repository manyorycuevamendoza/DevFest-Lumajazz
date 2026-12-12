"use client";

import React, { useState } from "react";
import { lookupCatalogFood } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
  className = "",
}: FoodAvatarProps) {
  const [failed, setFailed] = useState(false);
  const meta = lookupCatalogFood({ food_id: foodId, name: foodName, category });
  const resolvedSrc = src || meta?.imageUrl;

  const sizeClass =
    size === "hero"
      ? "w-full h-[200px] rounded-lg"
      : size === "lg"
      ? "w-[52px] h-[52px] rounded-full"
      : size === "md"
      ? "w-[48px] h-[48px] rounded-full"
      : "w-[44px] h-[44px] rounded-full";

  const toneBg =
    meta?.role === "vitamina_c"
      ? "bg-light-card-potenciador text-light-optimal"
      : meta?.role === "lacteo" || category === "lacteo"
      ? "bg-light-card-no-hemo text-light-secondary"
      : "bg-light-card-hemo text-light-primary";

  if (size === "hero") {
    if (!resolvedSrc || failed) {
      return (
        <div
          className={cn(
            sizeClass,
            toneBg,
            "flex items-center justify-center shrink-0 border border-light-outline-variant",
            className
          )}
          aria-label={foodName}
        >
          <MaterialIcon
            name={meta?.iconName || "restaurant"}
            className="text-[48px]"
          />
        </div>
      );
    }

    return (
      <img
        src={resolvedSrc}
        alt={foodName}
        onError={() => setFailed(true)}
        className={cn(sizeClass, "object-cover shrink-0", className)}
      />
    );
  }

  return (
    <Avatar className={cn(sizeClass, "shrink-0", className)}>
      {resolvedSrc && (
        <AvatarImage
          src={resolvedSrc}
          alt={foodName}
          className="object-cover"
        />
      )}
      <AvatarFallback
        className={cn(toneBg, "border border-light-outline-variant")}
      >
        <MaterialIcon
          name={meta?.iconName || "restaurant"}
          className="text-[22px]"
        />
      </AvatarFallback>
    </Avatar>
  );
}
