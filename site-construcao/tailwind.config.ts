import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        noir: { DEFAULT: "#111111", 900: "#0A0A0A", 800: "#1A1A1A", 700: "#262626" },
        ivory: { DEFAULT: "#F8F6F2", 200: "#EFEBE4" },
        gold: { DEFAULT: "#B89B62", light: "#CDB688", dark: "#8A7243" },
        ash: { DEFAULT: "#777777", dark: "#595959" },
        sand: { DEFAULT: "#D8CBB8", light: "#E8DFD2" },
        line: "#E3DDD3",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "Times New Roman", "serif"],
        sans: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: { label: "0.22em" },
      maxWidth: { site: "1360px" },
      transitionTimingFunction: { cinematic: "cubic-bezier(0.16, 1, 0.3, 1)" },
      keyframes: {
        kenburns: { "0%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
      },
      animation: { kenburns: "kenburns 14s cubic-bezier(0.16, 1, 0.3, 1) both" },
    },
  },
  plugins: [],
};

export default config;
