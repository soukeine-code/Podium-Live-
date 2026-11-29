/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { navy: '#101828', electric: '#2563EB', viol: '#7C3AED', gold: '#F5C451', silver: '#C0C7D1', bronze: '#CD7F32' },
      fontFamily: { sans: ['Sora', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
}
