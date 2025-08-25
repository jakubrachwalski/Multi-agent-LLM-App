// frontend/postcss.config.mjs
export default {
  plugins: {
    // Change this line:
    // tailwindcss: {},
    // To this:
    '@tailwindcss/postcss': {}, // <--- CHANGE THIS LINE
    autoprefixer: {},
  },
};