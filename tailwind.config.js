/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#1f1e1d',
        field: '#2a2927',
        'field-2': '#33322f',
        line: '#383733',
        ink: '#f2efe6',
        muted: '#a29d90',
        accent: '#7e8cb8',
        'on-accent': '#14161c',
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        serif: ['Fraunces', 'Iowan Old Style', 'Charter', 'Georgia', 'serif'],
        arabic: ['Noto Naskh Arabic', 'Geeza Pro', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
