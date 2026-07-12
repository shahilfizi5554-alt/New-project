/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#18181b',
        paper: '#f7f7f4',
        moss: '#2f6f4e',
        coral: '#d95f45',
        plum: '#6f4e7c',
        line: '#dfded7',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 40px rgba(24, 24, 27, 0.08)',
      },
    },
  },
  plugins: [],
};
