import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter Variable'", "'Plus Jakarta Sans Variable'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        display: ["'Inter Variable'", "'Plus Jakarta Sans Variable'", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["'JetBrains Mono Variable'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: {
          DEFAULT: "#F5F5F7",
          pure: "#FFFFFF",
          subtle: "#ECECEF",
          ink: "#0D0D0F",
          charcoal: "#1D1D1F",
          muted: "#6E6E73",
        },
      },
      letterSpacing: {
        editorial: "-0.048em",
        tightest: "-0.055em",
      },
      transitionTimingFunction: {
        "expo-out": "cubic-bezier(0.16, 1, 0.3, 1)",
        "quart-out": "cubic-bezier(0.25, 1, 0.5, 1)",
      },
      keyframes: {
        "marquee-left": {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
      },
      animation: {
        "marquee-left": "marquee-left 34s linear infinite",
        "pulse-subtle": "pulse-subtle 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
