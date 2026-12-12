import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap font-label transition-[color,background-color,border-color,transform] duration-state-change ease-state-change active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container",
        outline:
          "rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high",
        surface:
          "rounded-md bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high",
        tint: "rounded-full bg-light-primary-tint text-light-on-primary-tint border border-light-primary",
        ghost:
          "rounded-full text-light-on-surface hover:bg-light-surface-container-high",
        destructiveGhost:
          "rounded-full text-light-error hover:bg-light-error-container",
      },
      size: {
        default: "min-h-[48px] px-gutter-xl py-gutter-md text-label-lg",
        md: "min-h-[44px] px-gutter-md text-label-md",
        sm: "min-h-[36px] px-gutter-md text-label-sm",
        icon: "w-[44px] h-[44px] p-0 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
