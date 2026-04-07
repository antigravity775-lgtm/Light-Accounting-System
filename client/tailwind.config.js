/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef9ff',
          100: '#d8f1ff',
          200: '#b9e8ff',
          300: '#89daff',
          400: '#52c3ff',
          500: '#29a3f5',
          600: '#0d83e8',
          700: '#0a6bcf',
          800: '#0e54a1',
          900: '#0f3d72',
        },
        dark: {
          50:  '#f0f4ff',
          100: '#dde6f5',
          200: '#bacde8',
          300: '#8fafd6',
          400: '#608cc0',
          500: '#3f6fa8',
          600: '#2d5490',
          700: '#1e3a6e',
          800: '#121f40',
          900: '#090e28',
          950: '#05081a',
        },
        glass: 'rgba(255,255,255,0.05)',
      },
      fontFamily: {
        arabic: ['Cairo', 'Tajawal', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(31,38,135,0.37)',
        glow:  '0 0 20px rgba(41,163,245,0.4)',
        'glow-green': '0 0 20px rgba(16,185,129,0.4)',
        'glow-red':   '0 0 20px rgba(239,68,68,0.4)',
        card: '0 4px 24px rgba(0,0,0,0.4)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in':   'fadeIn 0.5s ease-out',
        'slide-up':  'slideUp 0.4s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'pulse-slow': 'pulse 3s infinite',
        'spin-slow':  'spin 8s linear infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { transform: 'translateY(20px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        slideRight: { from: { transform: 'translateX(-20px)', opacity: 0 }, to: { transform: 'translateX(0)', opacity: 1 } },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
