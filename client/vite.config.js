import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: { emptyOutDir: true, copyPublicDir: !isSsrBuild },
  // React Router ships an ES module build under the "module-sync" condition; use it during dev SSR.
  ssr: { resolve: { externalConditions: ['module-sync', 'node'] } },
}));
