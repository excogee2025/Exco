/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eaff",
          200: "#bcdaff",
          300: "#8ec2ff",
          400: "#599fff",
          500: "#357bff",
          600: "#1e5af5",
          700: "#1646e1",
          800: "#193bb6",
          900: "#1a378f",
        },
      },
    },
  },
  plugins: [],
};
