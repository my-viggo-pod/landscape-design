/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        deep: '#0E1310',
        surface: '#141B17',
        elevated: '#1A241F',
        oat: '#EFECE4',
        muted: '#A9B2AA',
        amber: '#D49B54',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', '"Noto Serif SC"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"PingFang SC"', '"Noto Sans SC"', '"Microsoft YaHei UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
