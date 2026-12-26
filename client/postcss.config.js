import { fileURLToPath } from 'url';
import tailwind from 'tailwindcss';
import autoprefixer from 'autoprefixer';
export default { plugins: [tailwind({ config: fileURLToPath(new URL('./tailwind.config.js', import.meta.url)) }), autoprefixer()] };
