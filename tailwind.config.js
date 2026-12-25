/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0f2b1e',
          md: '#1d4a30',
          lt: '#2d6647'
        },
        leaf: '#3d8b5e',
        mint: '#a8d5b5',
        cream: '#fdf8f0',
        warm: '#f5ede0',
        terra: {
          DEFAULT: '#c4602a',
          lt: '#e8825a'
        },
        gold: '#d4a847'
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif']
      }
    },
  },
  plugins: [],
}
