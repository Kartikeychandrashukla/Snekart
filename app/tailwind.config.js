/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest:   "#2F4A3F",
        sage:     "#A8BBA6",
        lavender: "#DCCFEE",
        dusty:    "#BFD1E1",
        peach:    "#F6C9B2",
        warm:     "#F7E2A6",
        cream:    "#FAF7F2",
        taupe:    "#E7E1D9",
        marigold: "#E3A857",
        blush:    "#F0B8C4",
      },
      fontFamily: {
        sans: ["Inter Variable", "Inter", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up":   "fade-up 0.45s ease-out both",
        "spin-slow": "spin 28s linear infinite",
      },
    },
  },
  plugins: [],
}

