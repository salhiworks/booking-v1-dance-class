/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f7f6f3',
          100: '#eeeae3',
          200: '#d8d2c6',
          300: '#b9b0a0',
          400: '#7d7468',
          500: '#4a443c',
          600: '#332e29',
          700: '#23201c',
          800: '#181614',
          900: '#0f0d0c',
        },
        plum: {
          50: '#f7f2fb',
          100: '#ece1f5',
          200: '#d6bdea',
          300: '#b48cd6',
          400: '#8e5cbb',
          500: '#6b3fa0',
          600: '#52307e',
          700: '#3f2563',
          800: '#2a1944',
          900: '#1a0f2b',
        },
        rose: {
          50: '#fff5f2',
          100: '#ffe5dc',
          200: '#ffc4b1',
          300: '#ff9c80',
          400: '#f47558',
          500: '#e75a3f',
        },
        gold: {
          50: '#fdf8ee',
          100: '#f7ebcd',
          200: '#ecd28f',
          300: '#dfb45a',
          400: '#c89734',
          500: '#a87822',
        },
        cream: {
          50: '#fbf8f4',
          100: '#f5efe6',
          200: '#ebe1cf',
        },
      },
      boxShadow: {
        soft: '0 2px 10px rgba(36, 25, 50, 0.06), 0 1px 2px rgba(36, 25, 50, 0.04)',
        lift: '0 30px 60px -20px rgba(36, 25, 50, 0.25), 0 12px 24px -12px rgba(36, 25, 50, 0.15)',
        ring: '0 0 0 1px rgba(36, 25, 50, 0.08), 0 8px 24px -12px rgba(36, 25, 50, 0.18)',
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease-out both',
        'fade-in': 'fadeIn 0.6s ease-out both',
        'scale-in': 'scaleIn 0.35s ease-out both',
        marquee: 'marquee 30s linear infinite',
        'float-slow': 'floatSlow 8s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
    },
  },
  plugins: [],
};
