import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#F5A000',
          yellowHover: '#E09200',
          black: '#111111',
          ink: '#171717',
          white: '#FFFFFF',
          surface: '#FFFFFF',
          subtle: '#FAFAFA',
          border: '#E5E7EB',
          muted: '#525252',
        },
        canvas: '#FFFFFF',
        ink: '#111111',
        amber: '#F5A000',
        muted: '#525252',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '12px',
      },
    },
  },
  plugins: [],
};

export default config;
