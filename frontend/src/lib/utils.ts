import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        "gutter-xs",
        "gutter-sm",
        "gutter-md",
        "gutter-lg",
        "gutter-xl",
        "section",
        "page-margin",
      ],
    },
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
