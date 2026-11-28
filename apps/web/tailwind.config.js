/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#080C12",
          elevated: "#101720",
          secondary: "#151E29",
        },
        border: {
          subtle: "#25313E",
          active: "#3B82F6",
        },
        txt: {
          primary: "#EDF3F8",
          secondary: "#94A3B8",
          muted: "#64748B",
        },
        flow: {
          inflow: "#38BDF8", // Positive Net Flow / Accumulation
          outflow: "#F97360", // Negative Net Flow / Depletion
          balanced: "#8493A5", // Balanced Hub
          link: "#60A5FA", // OD Connection
          selected: "#F4D35E", // Highlight
          forecast: "#A78BFA", // ML Prediction
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
