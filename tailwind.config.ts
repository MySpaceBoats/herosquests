import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#07091a",
        "card-dark": "#0d1117",
        "card-navy": "#0f172a",
        "card-blue": "#131c35",
        "border-glow": "rgba(124, 58, 237, 0.4)",
        quest: {
          gold: "#f59e0b",
          "gold-light": "#fcd34d",
          "gold-dark": "#b45309",
          purple: "#7c3aed",
          "purple-light": "#a855f7",
          "purple-dark": "#5b21b6",
          violet: "#6d28d9",
        },
      },
      fontFamily: {
        cinzel: ["var(--font-cinzel)", "serif"],
        inter: ["var(--font-inter)", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "quest-card":
          "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
        "gold-shimmer":
          "linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.1) 50%, transparent 100%)",
        "hero-gradient":
          "linear-gradient(180deg, #07091a 0%, #0d1240 40%, #07091a 100%)",
      },
      boxShadow: {
        "glow-purple": "0 0 20px rgba(124, 58, 237, 0.4)",
        "glow-gold": "0 0 20px rgba(245, 158, 11, 0.4)",
        "glow-sm": "0 0 10px rgba(124, 58, 237, 0.2)",
        card: "0 4px 24px rgba(0,0,0,0.5)",
      },
      animation: {
        shimmer: "shimmer 3s infinite",
        float: "float 4s ease-in-out infinite",
        "glow-pulse": "glow-pulse 2.5s ease-in-out infinite",
        "star-twinkle": "star-twinkle 3s ease-in-out infinite",
        "slide-up": "slide-up 0.4s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
        ticker: "ticker 20s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 15px rgba(124, 58, 237, 0.3)" },
          "50%": { boxShadow: "0 0 35px rgba(124, 58, 237, 0.7)" },
        },
        "star-twinkle": {
          "0%, 100%": { opacity: "0.3", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.2)" },
        },
        "slide-up": {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        ticker: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(-100%)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
