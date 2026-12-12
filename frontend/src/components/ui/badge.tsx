import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full font-label text-label-sm transition-colors",
  {
    variants: {
      variant: {
        primary: "bg-light-primary text-light-on-primary px-3 py-1",
        primaryTint:
          "bg-light-primary-tint text-light-on-primary-tint px-gutter-md py-gutter-xs",
        optimal:
          "bg-light-optimal-tint text-light-on-optimal-tint px-gutter-md py-gutter-xs",
        secondary:
          "bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs",
        error:
          "bg-light-error-container text-light-on-error-container px-gutter-sm py-gutter-xs",
        outline:
          "bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant px-3 py-1",
      },
    },
    defaultVariants: {
      variant: "outline",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
