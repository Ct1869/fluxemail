import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'radix-ui': path.resolve(__dirname, 'src/lib/radix-ui'),
    },
  },
  build: {
    target: 'esnext',
  },
});
