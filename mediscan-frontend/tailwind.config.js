/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy:     "#123B55",
        teal:     "#168C91",
        mint:     "#EAF5F5",
        pagebg:   "#F7FAFC",
        surface:  "#FFFFFF",
        border:   "#E2E8F0",
        bodytext: "#243746",
        muted:    "#718096",
        riskLow:  "#207544",
        riskMod:  "#946200",
        riskHigh: "#B42332",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04), 0 8px 24px -12px rgba(16,24,40,0.12)",
        soft: "0 2px 8px rgba(16,24,40,0.06)",
      },
    },
  },
  plugins: [],
};