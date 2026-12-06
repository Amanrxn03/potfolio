/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050507',
        charcoal: '#0d0e13',
        graphite: '#161820',
        alabaster: '#f4f4f6',
        silver: '#9aa0ac',
        cyan: {
          electric: '#38bdf8',
          glow: '#00d4ff',
        },
      },
      fontFamily: {
        display: ['"Syne"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        editorial: '-0.03em',
        widest: '0.24em',
      },
    },
  },
  plugins: [],
};
