import { defineConfig } from 'vite';

export default defineConfig({
  base: '/penguin-dash/',
  // Phaser 本體就超過預設的 500 kB 警告門檻
  build: { chunkSizeWarningLimit: 2000 },
});
