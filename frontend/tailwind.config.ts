import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#145c43",
        "forest-dark": "#104a36",
        saffron: "#ed9b42",
        ink: "#1d2b25",
        muted: "#6d7973",
        canvas: "#f5f7f5",
      },
      boxShadow: {
        soft: "0 8px 26px rgba(27, 55, 42, .06)",
      },
    },
  },
  plugins: [],
};

export default config;
