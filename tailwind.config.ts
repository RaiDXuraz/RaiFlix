import type { Config } from "tailwindcss";

// Anikoto-style dark blue palette (reference restyle)
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b1622",          // body
        panel: "#142030",       // secondary
        "panel-2": "#20334d",   // secondary1
        "panel-3": "#2a3f5c",   // total badge / lighter
        line: "rgb(255 255 255 / 0.08)",
        "line-2": "#3E526C",    // light
        ink: "#e8eef4",         // text on dark
        soft: "#a0b1c5",        // body text
        mute: "#8097b2",        // gray2
        accent: "#26A3D6",      // primary cyan-blue
        "accent-2": "#3caedc",  // hover
        sub: "#0084b9",         // ep-status sub
        dub: "#b1495c",         // ep-status dub
        gold: "#ffc107",
        bad: "#dc3545",
        warn: "#ffc107",
      },
      borderRadius: { xs: "4px", sm: "6px", DEFAULT: "10px", lg: "16px" },
      maxWidth: { site: "1800px" },
      fontFamily: {
        sans: ["Nunito", "Archivo", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["Bebas Neue", "Nunito", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
