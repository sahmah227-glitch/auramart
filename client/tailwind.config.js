/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        body: "#374151",
        muted: "#6b7280",
        line: "#e5e7eb",
        wash: "#f4f5f7",
        deal: "#d92d20",
        good: "#0f7b4f",
        brand: "#111827",
        // legacy aliases kept so older markup still renders with the store palette
        paper: "#ffffff",
        chalk: "#f9fafb",
        graphite: "#4b5563",
        mist: "#e5e7eb",
        clay: "#d92d20",
        moss: "#0f7b4f",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        display: ["var(--font-sans)", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      letterSpacing: {
        label: "0.08em",
      },
      borderRadius: {
        card: "8px",
      },
      maxWidth: {
        page: "1320px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(17, 24, 39, 0.06), 0 8px 24px rgba(17, 24, 39, 0.06)",
      },
    },
  },
  plugins: [],
};
