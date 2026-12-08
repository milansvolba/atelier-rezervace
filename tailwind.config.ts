import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        free: "#F1EFE8",
        booked: "#5DCAA5",
        pending: "#FAC775",
        rental: "#F0997B",
        // Kalendář obsazenosti v naší paletě (DESIGN.md, sekce 5): jemné tóny petrolejové, stav vždy i slovem v legendě.
        cal: {
          free: "#e3ede9",
          taken: "#aebfba",
          prep: "#e3e3e1",
          pending: "#f0dba9",
          pendingInk: "#6c5319",
        },
        // Neutrální stupnice odvozená z tokenů (ink, ink-soft, line, background); nahrazuje výchozí šedou Tailwindu.
        gray: {
          50: "#f8f8f6",
          100: "#f2f2f0",
          200: "#e3e3e1",
          300: "#c9ccc8",
          400: "#8a928e",
          500: "#6b746f",
          600: "#57615c",
          700: "#3f4743",
          800: "#2a302d",
          900: "#1c1c1c",
        },
        // Sladěno s brand paletou hlavního webu ateliernapobrezi.cz (styles.css)
        brand: {
          bg: "#f2f2f0",
          bgAlt: "#ffffff",
          ink: "#1c1c1c",
          inkSoft: "#57615c",
          accent: "#d3a53c",
          accentSoft: "#f0dba9",
          accentHover: "#e0b555",
          accentDark: "#6c5319",
          sea: "#2f4a4a",
          navy: "#141d33",
          line: "#e3e3e1",
        },
      },
      // Zaoblení podle DESIGN.md: pole 8 px, karty a okna 14 px, tlačítka plně oblá (rounded-full).
      borderRadius: { md: "8px", xl: "14px" },
      fontFamily: {
        display: ["var(--font-comfortaa)", "Segoe UI", "sans-serif"],
        body: ["var(--font-work-sans)", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
