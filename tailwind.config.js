/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'ui-serif', 'serif'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ink: '#0D0D0D',
        paper: '#F7F7F5',
        line: '#E2E2DD',
        muted: '#595954',
        brand: 'rgb(var(--brand-primary-rgb) / <alpha-value>)',
        'brand-soft': 'rgb(var(--brand-soft-rgb) / <alpha-value>)',
        'brand-dark': 'rgb(var(--brand-dark-rgb) / <alpha-value>)',
        accent: '#F5B700',
        'accent-soft': '#FFF6D6',
        signal: '#C81E1E',
        forest: '#0F6B46',
      },
    },
  },
  plugins: [],
};
