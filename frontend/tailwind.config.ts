// frontend/tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',      // Scan files in the 'pages' directory
    './components/**/*.{js,ts,jsx,tsx}', // Scan files in the 'components' directory
    // You can add more paths here if you have other directories with Tailwind classes
  ],
  theme: {
    extend: {
      // You can extend Tailwind's default theme here if needed
    },
  },
  plugins: [],
};
export default config;