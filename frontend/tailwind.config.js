/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#071426",
        panel: "#0D2038",
        card: "#10243D",
        blue: "#2196F3",
        cyan: "#55C7FF",
        ink: "#EAF2FF",
        muted: "#A8BCD4"
      },
      boxShadow: {
        glow: "0 0 40px rgba(33,150,243,.14)"
      }
    }
  },
  plugins: []
};
