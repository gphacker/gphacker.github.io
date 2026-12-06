import { defineConfig } from 'vite';
import { contentValidationPlugin } from './src/content/vite-plugin';

export default defineConfig({
  base: '/',
  build: { target: 'es2022' },
  plugins: [contentValidationPlugin()],
});
