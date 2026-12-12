import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Reconoce los tokens tipográficos del design system Stitch (text-label-md, text-title-lg, ...)
// como tamaños de fuente para que reemplacen a text-sm/text-xs/text-base de shadcn.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "display-lg-mobile",
            "headline-lg",
            "headline-md",
            "title-lg",
            "title-md",
            "body-lg",
            "body-md",
            "label-lg",
            "label-md",
            "label-sm",
            "mono-md",
          ],
        },
      ],
      "font-family": [
        {
          font: ["display", "headline", "title", "body", "label", "mono"],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
