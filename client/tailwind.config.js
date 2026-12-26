import { fileURLToPath } from 'url';
const here = fileURLToPath(new URL('.', import.meta.url));
export default {
  content: [`${here}index.html`, `${here}src/**/*.{js,jsx}`],
  theme: {
    extend: {
      colors: { brand: '#A8E6A3', mint: '#E8F7E5', forest: '#173D2B', paper: '#F7FAF5', ink: '#18251D' },
      fontFamily: { sans: ['"Inter Variable"', 'system-ui', 'sans-serif'], display: ['"Plus Jakarta Sans Variable"', '"Inter Variable"', 'sans-serif'] },
      boxShadow: { soft: '0 10px 40px -12px rgba(23,61,43,.14)' },
    },
  },
  plugins: [],
};
