import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        action: "#2D9E6B",
        "action-h": "#24855A",
        ink: "#1A1F1C",
        muted: "#6B7A72",
        "g-main": "#FAFAF8",
        "g-alt": "#F0F4EF",
        "g-dark": "#1A2B22",
        ok: "#2D9E6B",
        warn: "#D97706",
        danger: "#DC2626",
      },
      fontFamily: {
        display: ["var(--font-display)", "Plus Jakarta Sans", "sans-serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
        btn: "12px",
      },
      spacing: {
        s1: "4px",
        s2: "8px",
        s3: "12px",
        s4: "16px",
        s5: "24px",
        s6: "32px",
        s7: "48px",
        s8: "64px",
      },
    },
  },
  plugins: [],
};

export default config;
