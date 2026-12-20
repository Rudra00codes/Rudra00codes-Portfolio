import { defineConfig } from 'vite';
import { resolve } from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  root: 'src',
  envDir: '../',
  publicDir: '../public',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
      },
    },
  },
  css: {
    devSourcemap: true,
    preprocessorOptions: {
      css: {
        charset: false
      }
    }
  },
  optimizeDeps: {},
  server: {
    port: 3000,
    open: true,
    // Enable only when explicitly tunneling for local testing: VITE_ALLOW_TUNNEL=true
    ...(process.env.VITE_ALLOW_TUNNEL === 'true' ? { allowedHosts: true } : {}),
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});