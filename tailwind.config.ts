import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F1F3EF",
        card: "#FBFAF5",
        ink: "#182A20",
        "ink-soft": "#4A5A50",
        line: "#DCDED6",
        call: "#2B5D8C",
        "call-dark": "#20486D",
        whats: "#3E7D5C",
        "whats-dark": "#2F6248",
        danger: "#9C3B3B",
        "danger-dark": "#7E2E2E",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
        tab: "6px 6px 0 0",
      },
      boxShadow: {
        card: "0 1px 2px rgba(24,42,32,0.06), 0 1px 1px rgba(24,42,32,0.04)",
        "card-hover": "0 6px 16px rgba(24,42,32,0.10)",
        modal: "0 20px 60px rgba(24,42,32,0.25)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "rise-in": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.15s ease-out",
        "rise-in": "rise-in 0.2s cubic-bezier(0.16,1,0.3,1)",
      },
    },
  },
  plugins: [],
};

export default config;
