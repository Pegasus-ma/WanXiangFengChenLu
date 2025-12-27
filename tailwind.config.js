/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'ma-shan': ['"Ma Shan Zheng"', 'cursive'],
        'long-cang': ['"Long Cang"', 'cursive'],
        'zhi-mang': ['"Zhi Mang Xing"', 'cursive'],
      },
      colors: {
        game: {
          base: '#1a1a1a',
          panel: '#2a2a2a',
          accent: '#4f46e5',
          text: '#e5e5e5'
        }
      },
      animation: {
        'slow-zoom': 'slowZoom 30s ease-in-out infinite',
        'fade-in': 'fadeIn 0.8s ease-out forwards',
      },
      keyframes: {
        slowZoom: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        fadeIn: {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}