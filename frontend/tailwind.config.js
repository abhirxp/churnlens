/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        dark: {
          canvas: "#111315",
          sidebar: "#16181A",
          card: "#1E2023",
          border: "#2C2F33",
          accent: "#B8F34E",
          emerald: "#10B981",
          danger: "#EF4444",
          text: "#F8FAFC",
          muted: "#8A8F98",
        },
        light: {
          canvas: "#F4F6F8",
          card: "#FFFFFF",
          border: "#E2E8F0",
          accent: "#84CC16",
          emerald: "#059669",
          text: "#0F172A",
          muted: "#64748B",
        },
      },
    },
  },
  plugins: [],
};
