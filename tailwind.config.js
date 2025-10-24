/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          100: '#EBF3FF',
          200: '#CCE1FF',
          300: '#9BC2FF',
          400: '#5D9DFF',
          500: '#3A7BFA',
          600: '#285FCD',
          700: '#1F4AA1',
        },
        slate: {
          900: '#0F172A',
        },
      },
      boxShadow: {
        'soft-lg':
          '0 20px 45px -20px rgba(30, 64, 175, 0.35), 0 20px 25px -15px rgba(15, 23, 42, 0.15)',
      },
      backgroundImage: {
        'gradient-sky': 'linear-gradient(135deg, #3A7BFA 0%, #67C6FF 100%)',
      },
    },
  },
  plugins: [],
}
