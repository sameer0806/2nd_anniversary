/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        midnight: '#05060f',
        navy: '#0a1030',
        gold: { DEFAULT: '#dcc191', bright: '#f3dfb2', deep: '#c9a96e' },
        ivory: '#f6efe2',
        lavender: '#b9abea',
      },
    },
  },
  plugins: [],
};
