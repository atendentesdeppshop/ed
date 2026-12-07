import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/michael/**/*.{js,ts,jsx,tsx}",
    "./src/components/michael/**/*.{js,ts,jsx,tsx}",
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
