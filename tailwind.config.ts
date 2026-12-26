import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        panel: "var(--panel)",
        ink: "var(--ink)",
        accent: "var(--accent)",
        azure: "var(--azure)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-plex)", "sans-serif"],
        serif: ["var(--font-display)", "serif"],
        mono: ["var(--font-plex)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
