import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          brand: '#103F42',
          deep: '#092C2F',
        },
        turquoise: {
          DEFAULT: '#09C9AC',
          light: '#39E3C5',
        },
        offwhite: '#F7F7F2',
        charcoal: '#171B1B',
        canvas: '#F7F7F2',
        ink: '#171B1B',
        amber: '#F5A000',
        muted: '#5D6B6C',
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-space)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
