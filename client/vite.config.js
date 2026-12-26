import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Safari 14.1 (not 14) is needed for esbuild 0.28 to build destructuring code.
const target = ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14.1'];

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: { target, emptyOutDir: true, copyPublicDir: !isSsrBuild },
  optimizeDeps: { esbuildOptions: { target } },
  // React Router ships an ES module build under the "module-sync" condition; use it during dev SSR.
  ssr: { resolve: { externalConditions: ['module-sync', 'node'] } },
}));