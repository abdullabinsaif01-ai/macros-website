/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: { colors: { teal: { 500: '#0F9D8A', 700: '#0B7A6B' } } } },
  plugins: []
};