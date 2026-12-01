/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clay: {
          50:  '#fdf6f0',
          100: '#faeae0',
          200: '#f3d0b5',
          300: '#e8aa80',
          400: '#da8050',
          500: '#c96535',
          600: '#b5502a',
          700: '#953e24',
          800: '#783323',
          900: '#622c1f',
        },
        brand: {
          DEFAULT: '#3D1F1F',
          dark: '#2A1515',
          light: '#5C3030',
        },
        gold: {
          DEFAULT: '#C8922A',
          light: '#E8B84B',
          pale: '#FDF3DC',
        },
        cream: '#FAF7F2',
        sand: '#EDE8DF',
        jungle: '#2D5A27',
        mist: '#7B9EA6',
        charcoal: '#1A1A1A',
        muted: '#6B6258',

      },
      fontFamily: {
        display: ['"Nunito"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
        'slide-in': 'slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(16px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideIn: {
          '0%': { opacity: 0, transform: 'translateX(-12px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: 0.3, transform: 'scale(0.8)' },
          '50%': { opacity: 1, transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
