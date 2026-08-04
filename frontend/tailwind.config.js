/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ledger: {
          bg: '#F7F8FA',
          panel: '#FFFFFF',
          ink: '#1B2340',
          slate: '#5B6478',
          line: '#E4E7EE',
        },
        brand: {
          50: '#EEF1FB',
          100: '#DCE2F6',
          400: '#4C5FA8',
          500: '#2F3E7A',
          600: '#1B2340',
          700: '#141A30',
        },
        stock: {
          good: '#0F9D74',
          low: '#D97706',
          out: '#DC2626',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(27, 35, 64, 0.04), 0 1px 12px rgba(27, 35, 64, 0.05)',
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
};
