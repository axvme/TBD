import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: "var(--color-background)",
        sidebar: "var(--color-sidebar)",
        toolbar: "var(--color-toolbar)",
        surface: "var(--color-surface)",
        elevated: "var(--color-surface-elevated)",
        primary: "var(--color-text-primary)",
        secondary: "var(--color-text-secondary)",
        line: "var(--color-border)",
        accent: "var(--color-accent)",
        "accent-contrast": "var(--color-accent-contrast)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        danger: "var(--color-error)",
        info: "var(--color-info)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      borderRadius: {
        control: "6px",
        panel: "10px",
      },
      boxShadow: {
        overlay: "0 12px 32px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
} satisfies Config;
