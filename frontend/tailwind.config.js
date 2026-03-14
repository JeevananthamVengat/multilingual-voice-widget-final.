/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary:  { DEFAULT: '#6366f1', dark: '#4f46e5' },
        surface:  { DEFAULT: '#1e1e2e', light: '#2a2a3e', lighter: '#313147' },
        accent:   { teal: '#14b8a6', purple: '#a855f7', orange: '#f97316' },
      },
      animation: {
        'pulse-slow':  'pulse 3s ease-in-out infinite',
        'wave':        'wave 1.4s linear infinite',
        'slide-up':    'slideUp 0.25s ease-out',
        'fade-in':     'fadeIn 0.2s ease-out',
      },
      keyframes: {
        wave:    { '0%,100%': { transform: 'scaleY(0.4)' }, '50%': { transform: 'scaleY(1)' } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
      },
    },
  },
  plugins: [],
};
