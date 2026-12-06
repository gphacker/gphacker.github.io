import { defineConfig, type Plugin } from 'vite';
import { contentValidationPlugin } from './src/content/vite-plugin';

/**
 * GitHub Pages cannot send headers, so the policy ships as a meta tag. Build-only:
 * the dev server needs inline styles for hot reload.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests',
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'portfolio-csp',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY }, injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig({
  base: '/',
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
  plugins: [contentValidationPlugin(), cspPlugin()],
});
