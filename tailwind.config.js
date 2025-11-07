/** @type {import('tailwindcss').Config} */
module.exports = {
content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      spacing: {
        xs: "0.25rem",
        sm: "0.5rem",
        md: "1rem",
        lg: "1.5rem",
        xl: "2rem",
      },
      colors: {
        pri: "#FF8A65",
        sec: "#FFD7C4",
        thd: "#FFCBA4",
      },
    },
  },
  plugins: [],
  corePlugins:{
    preflight:false
  }
}

