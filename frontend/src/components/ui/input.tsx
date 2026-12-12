import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus-visible:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
