/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          light: "rgb(var(--primary-light) / <alpha-value>)",
          DEFAULT: "rgb(var(--primary-color) / <alpha-value>)",
          dark: "rgb(var(--primary-hover) / <alpha-value>)",
        },
        blue: {
          50: "rgb(var(--primary-light) / <alpha-value>)",
          100: "rgb(var(--primary-light) / <alpha-value>)",
          500: "rgb(var(--primary-color) / <alpha-value>)",
          600: "rgb(var(--primary-color) / <alpha-value>)",
          700: "rgb(var(--primary-hover) / <alpha-value>)",
        },
        "background-light": "rgb(var(--bg-page) / <alpha-value>)",
        "background-dark": "rgb(var(--bg-page) / <alpha-value>)",
        "surface-dark": "rgb(var(--bg-card) / <alpha-value>)",
        "surface": "rgb(var(--bg-card) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Inter", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.75rem",
        sm: "0.375rem",
        lg: "1rem",
        xl: "1.125rem",
        "2xl": "1.5rem",
        full: "9999px",
      },
    },
  },
};
