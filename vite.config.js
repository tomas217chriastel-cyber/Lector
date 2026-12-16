import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the build run from any folder (claude.ai artifact, GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { assetsInlineLimit: 0, sourcemap: false }
});
