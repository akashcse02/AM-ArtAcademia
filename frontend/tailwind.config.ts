import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#F6F0E4', deep: '#EEE5D5', card: '#FFFCF5' },
        ink: { DEFAULT: '#292720', soft: '#5E594F' },
        pigment: {
          vermilion: '#C85B3D',
          indigo: '#4F6C8B',
          saffron: '#D5A441',
          moss: '#55725A',
          cobalt: '#4C78A8',
          rose: '#A66B82',
          charcoal: '#292720',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['DM Sans', 'Arial', 'sans-serif'],
        bangla: ['Hind Siliguri', 'sans-serif'],
      },
      boxShadow: {
        paper: '0 22px 55px rgba(54, 43, 25, .12)',
      },
    },
  },
  plugins: [],
};

export default config;
