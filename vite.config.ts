import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Keep shared React and CommonJS helpers out of the lazy WebGL chunks.
        manualChunks(id) {
          if (
            id.includes('vite/preload-helper') ||
            id.includes('commonjsHelpers') ||
            /node_modules\/(react|react-dom|scheduler)\//.test(id)
          ) {
            return 'vendor-react';
          }
          if (id.includes('/node_modules/three/')) return 'vendor-three';
          if (/node_modules\/(@react-three|meshoptimizer|three-stdlib)\//.test(id)) return 'vendor-viewport';
          if (/node_modules\/(@firebase|firebase)\//.test(id)) return 'vendor-firebase';
        },
      },
    },
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
});
