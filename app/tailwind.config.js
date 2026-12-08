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
        festive:  "#B4232C", // deep festive red (the maroon box in the hero photo); white text passes contrast
      },
      fontFamily: {
        sans: ["Inter Variable", "Inter", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        // The track holds the list twice, so sliding it by half loops seamlessly.
        marquee: {
          from: { transform: "translateX(0)" },
          to:   { transform: "translateX(-50%)" },
        },
        // A light streak that sweeps across a button, then rests until the next loop.
        shine: {
          "0%":        { transform: "translateX(-150%) skewX(-20deg)" },
          "45%, 100%": { transform: "translateX(350%) skewX(-20deg)" },
        },
      },
      animation: {
        shine:       "shine 3.5s ease-in-out infinite",
        marquee:     "marquee 45s linear infinite",
        "fade-up":   "fade-up 0.45s ease-out both",
        "spin-slow": "spin 28s linear infinite",
      },
    },
  },
  plugins: [],
}

