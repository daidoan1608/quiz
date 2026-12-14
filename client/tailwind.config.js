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
        // Text/icon color on solid primary fills (white in light, dark navy in dark mode)
        "on-primary": "rgb(var(--on-primary) / <alpha-value>)",
        // `blue-*` follows the active theme so legacy classes never leak a fixed blue.
        // 800-950 are only used with the `dark:` prefix -> map to the dark tinted surface.
        blue: {
          50: "rgb(var(--primary-light) / <alpha-value>)",
          100: "rgb(var(--primary-light) / <alpha-value>)",
          200: "rgb(var(--primary-hover) / <alpha-value>)",
          300: "rgb(var(--primary-hover) / <alpha-value>)",
          400: "rgb(var(--primary-color) / <alpha-value>)",
          500: "rgb(var(--primary-color) / <alpha-value>)",
          600: "rgb(var(--primary-color) / <alpha-value>)",
          700: "rgb(var(--primary-hover) / <alpha-value>)",
          800: "rgb(var(--primary-light) / <alpha-value>)",
          900: "rgb(var(--primary-light) / <alpha-value>)",
          950: "rgb(var(--primary-light) / <alpha-value>)",
        },
        // Single neutral scale aligned with the --aura-* surface tokens, so
        // `dark:bg-gray-800` equals --aura-surface and `gray-700` equals --aura-border.
        gray: {
          50: "#f6f9fd",
          100: "#eef3f8",
          200: "#d5deeb",
          300: "#aeb8ca",
          400: "#8b97aa",
          500: "#64748b",
          600: "#475569",
          700: "#314158",
          800: "#182234",
          900: "#0d1424",
          950: "#080d1c",
        },
        "background-light": "rgb(var(--bg-page) / <alpha-value>)",
        "background-dark": "rgb(var(--bg-page) / <alpha-value>)",
        "surface-dark": "rgb(var(--bg-card) / <alpha-value>)",
        "surface": "rgb(var(--bg-card) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Lexend", "Inter", "sans-serif"],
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
