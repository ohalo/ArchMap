import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './data/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f6f8fb',
          100: '#eceef4',
          200: '#d7dbe6',
          300: '#b4bccd',
          400: '#8793ad',
          500: '#667391',
          600: '#515c77',
          700: '#424b60',
          800: '#394051',
          900: '#333846',
          950: '#222531',
        },
        brand: {
          50: '#eef4ff',
          100: '#dbe7ff',
          200: '#bdd2ff',
          300: '#8fb4ff',
          400: '#598bff',
          500: '#3563f5',
          600: '#2044db',
          700: '#1a35b0',
          800: '#1b2e8c',
          900: '#1c2a6f',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 8px 24px rgba(16,24,40,.04)',
        lift: '0 4px 12px rgba(16,24,40,.08), 0 16px 40px rgba(16,24,40,.08)',
      },
    },
  },
  plugins: [],
};

export default config;
