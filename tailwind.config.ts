import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#090d20',
        twilight: '#131937',
        roseGlow: '#ff6b9d',
        blush: '#ffc2d6',
        warmGold: '#ffd384',
        heartRed: '#ff4275',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        hand: ['var(--font-hand)', 'cursive'],
      },
      animation: {
        'pulse-soft': 'pulseSoft 2.8s ease-in-out infinite',
        'float-slow': 'floatSlow 4.5s ease-in-out infinite',
        'glow-heart': 'glowHeart 2.2s ease-in-out infinite',
      },
      keyframes: {
        pulseSoft: {
          '0%, 100%': { opacity: '0.75', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.04)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glowHeart: {
          '0%, 100%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 12px rgba(255,66,117,0.75))' },
          '50%': { transform: 'scale(1.1)', filter: 'drop-shadow(0 0 28px rgba(255,107,157,0.95))' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
