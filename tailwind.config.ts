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
        // من لوجو كراكيب
        primary: {
          DEFAULT: "#0B2C2F",
          soft: "#143A3E",
          light: "#1E4A4F",
        },
        accent: {
          DEFAULT: "#4DE8E0",
          soft: "#7EF0EA",
          dark: "#2BC4BC",
        },
        gold: {
          DEFAULT: "#E8C547",
          soft: "#F5D76E",
          dark: "#C9A83A",
        },
        brown: {
          DEFAULT: "#A67C52",
          soft: "#C4A07A",
        },
        pink: {
          DEFAULT: "#F8A5C2",
          soft: "#FBCFE8",
        },
        page: "#F7F9F9",
        card: "#FFFFFF",
        ink: "#1A2E2F",
        muted: "#5A7072",
        border: "#E2EBEB",
      },
      fontFamily: {
        sans: ["var(--font-cairo)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
      },
      boxShadow: {
        soft: "0 4px 20px rgba(11, 44, 47, 0.08)",
        card: "0 2px 12px rgba(11, 44, 47, 0.06)",
        glow: "0 0 24px rgba(77, 232, 224, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
