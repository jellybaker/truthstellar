import { defineConfig } from 'vite';

export default defineConfig({
  base: '/truthstellar/',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 200,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
});
