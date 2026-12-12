import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Semánticos shadcn/ui mapeados a Stitch IronCoach
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        // Tokens Stitch IronCoach
        "light-primary": "#C81E1E",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#991B1B",
        "light-on-primary-container": "#FFFFFF",
        "light-primary-tint": "#FEF2F2",
        "light-on-primary-tint": "#991B1B",
        "light-optimal": "#2E7D32",
        "light-on-optimal": "#FFFFFF",
        "light-optimal-bar": "#388E3C",
        "light-optimal-tint": "#ECFDF5",
        "light-on-optimal-tint": "#1B5E20",
        "light-secondary": "#B45309",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-accent": "#D97706",
        "light-secondary-container": "#FFFBEB",
        "light-on-secondary-container": "#92400E",
        "light-tertiary": "#991B1B",
        "light-on-tertiary": "#FFFFFF",
        "light-tertiary-container": "#FEF2F2",
        "light-on-tertiary-container": "#991B1B",
        "light-error": "#DC2626",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FEF2F2",
        "light-on-error-container": "#991B1B",
        "light-error-border": "#FECACA",
        "light-card-hemo": "#FDF2F0",
        "light-card-no-hemo": "#FEF9EE",
        "light-card-potenciador": "#F0F9F4",
        "light-background": "#FAF7F5",
        "light-on-background": "#1C1917",
        "light-surface": "#FAF7F5",
        "light-surface-dim": "#EFEAE6",
        "light-surface-bright": "#FAF7F5",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#FDF2F0",
        "light-surface-container": "#FAF7F5",
        "light-surface-container-high": "#F5F0EC",
        "light-surface-container-highest": "#EAE4DF",
        "light-on-surface": "#1C1917",
        "light-surface-variant": "#F0EAE6",
        "light-on-surface-variant": "#57534E",
        "light-outline": "#6B7280",
        "light-outline-variant": "#F0EAE6",
        "light-inverse-surface": "#1C1917",
        "light-inverse-on-surface": "#FAF7F5",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "12px",
        "gutter-lg": "16px",
        "gutter-xl": "24px",
        section: "28px",
        "page-margin": "16px",
      },
      fontFamily: {
        display: ["var(--font-instrument)", '"Instrument Sans"', "sans-serif"],
        headline: ["var(--font-instrument)", '"Instrument Sans"', "sans-serif"],
        title: ["var(--font-jakarta)", '"Plus Jakarta Sans"', "sans-serif"],
        body: ["var(--font-jakarta)", '"Plus Jakarta Sans"', "sans-serif"],
        label: ["var(--font-jakarta)", '"Plus Jakarta Sans"', "sans-serif"],
        mono: ["var(--font-spline-mono)", '"Spline Sans Mono"', "monospace"],
      },
      fontSize: {
        "display-lg": [
          "36px",
          { lineHeight: "42px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "30px",
          { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-lg": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-md": [
          "22px",
          { lineHeight: "28px", letterSpacing: "-0.15px", fontWeight: "700" },
        ],
        "title-lg": [
          "18px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "title-md": [
          "16px",
          { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "15px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "label-md": [
          "13px",
          { lineHeight: "18px", letterSpacing: "0.1px", fontWeight: "600" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
        "mono-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" },
        ],
      },
      transitionDuration: {
        "state-change": "100ms",
        "surface-enter": "220ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
