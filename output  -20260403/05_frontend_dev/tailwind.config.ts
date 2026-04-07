import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Primary
        "primary-50":  "#EFF6FF",
        "primary-500": "#3B82F6",
        "primary-600": "#2563EB",
        "primary-700": "#1D4ED8",
        // Neutral
        "neutral-50":  "#F9FAFB",
        "neutral-200": "#E5E7EB",
        "neutral-400": "#9CA3AF",
        "neutral-500": "#6B7280",
        "neutral-700": "#374151",
        "neutral-900": "#111827",
        // Semantic
        "error-500":   "#EF4444",
        "error-600":   "#DC2626",
        "success-600": "#16A34A",
      },
      borderRadius: {
        md:   "6px",
        lg:   "8px",
        xl:   "12px",
      },
      boxShadow: {
        sm:    "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        md:    "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
        focus: "0 0 0 2px #fff, 0 0 0 4px #3B82F6",
      },
      screens: {
        sm:  "640px",
        md:  "768px",
        lg:  "1024px",
      },
    },
  },
  plugins: [],
};
export default config;
