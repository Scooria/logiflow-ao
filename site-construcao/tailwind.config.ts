import type { Config } from "tailwindcss";

/**
 * Paleta: bege elegante como fundo, tinta café-escura e dourado do logótipo.
 * Os nomes antigos (ivory, noir, gold…) mantêm-se para que todo o site e o painel herdem a nova paleta.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: { DEFAULT: "#EFE8DD", 200: "#E6DDCF", 50: "#F7F3EC" },
        noir: { DEFAULT: "#1E1B17", 900: "#15120F", 800: "#2A2621", 700: "#3A342D" },
        gold: { DEFAULT: "#C2A15A", light: "#D9BF85", dark: "#8A6A2C" },
        ash: { DEFAULT: "#7A7166", dark: "#5C544A" },
        sand: { DEFAULT: "#D9CCB8", light: "#E4D9C8" },
        line: "#D8CDBC",
      },
      fontFamily: {
        display: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
        sans: ["var(--font-sans)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: { label: "0.18em", tightest: "-0.045em" },
      maxWidth: { site: "1320px" },
      borderRadius: { "4xl": "2rem", "5xl": "2.75rem" },
      transitionTimingFunction: { cinematic: "cubic-bezier(0.16, 1, 0.3, 1)" },
      keyframes: {
        kenburns: { "0%": { transform: "scale(1.08)" }, "100%": { transform: "scale(1)" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      animation: {
        kenburns: "kenburns 14s cubic-bezier(0.16, 1, 0.3, 1) both",
        floaty: "floaty 7s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
