/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          DEFAULT: '#1B190E',
          900: '#13110A',
          800: '#1B190E',
          700: '#242114',
          600: '#2E2A1A',
          500: '#3A3522',
        },
        gold: {
          DEFAULT: '#C9A55C',
          light: '#E4CA8D',
          pale: '#F1E3BF',
          dark: '#9C7C3C',
        },
        ivory: {
          DEFAULT: '#F4EDE0',
          muted: '#B9AF9A',
          dim: '#857C68',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Jost', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      letterSpacing: {
        luxe: '0.32em',
      },
      boxShadow: {
        frame: '0 30px 60px -20px rgba(0,0,0,0.65)',
      },
    },
  },
  plugins: [],
};
