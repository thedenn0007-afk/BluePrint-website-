import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        gold: {
          400: '#e8c96d',
          500: '#c9a84c',
          600: '#a8872e',
        },
        ink: {
          50: '#f0ede6',
          100: '#d4d0c8',
          400: 'rgba(240,237,230,0.5)',
          900: '#0a0a0f',
          950: '#06060a',
        },
      },
      animation: {
        'slide-up': 'slideUp 0.4s cubic-bezier(0.4,0,0.2,1)',
        'fade-in': 'fadeIn 0.3s ease',
      },
      keyframes: {
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config
