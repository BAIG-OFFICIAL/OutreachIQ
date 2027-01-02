/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        electric: "var(--color-electric)",
        deepPurple: "var(--color-deep-purple)",
        lavender: {
          soft: "var(--color-soft-lavender)",
          light: "var(--color-light-lavender)",
        },
        surface: {
          main: "var(--color-background-main)",
          sidebar: "var(--color-background-sidebar)",
          card: "var(--color-background-card)",
          secondary: "var(--color-background-secondary)",
        },
        content: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
          muted: "var(--color-text-muted)",
          inverse: "var(--color-text-inverse)",
        },
        border: "var(--color-border)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)",
        information: "var(--color-information)",
      },
      boxShadow: {
        soft: "var(--shadow-card)",
        "soft-hover": "var(--shadow-card-hover)",
      },
    },
  },
  plugins: [],
}
