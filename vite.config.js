import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Preview answers with the headers Vercel sends, so the tests run under the real CSP.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const siteHeaders = Object.fromEntries(
  vercel.headers.find((rule) => rule.source === '/(.*)').headers.map(({ key, value }) => [key, value]),
);

// In dev nothing is prerendered, but index.html still needs the head of the requested language.
const devHead = {
  name: 'dev-head',
  apply: 'serve',
  async transformIndexHtml(html, { server, originalUrl = '/' }) {
    const { fillTemplate } = await server.ssrLoadModule('/src/head.js');
    const { langFromPath } = await server.ssrLoadModule('/src/i18n.jsx');
    return fillTemplate(html, langFromPath(originalUrl.split('?')[0]));
  },
};

export default defineConfig(({ isPreview }) => ({
  // Preview must answer 404 for what is missing, or the tests would get index.html instead.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), devHead],
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  server: {
    port: 3000,
  },
  preview: {
    headers: siteHeaders,
  },
}));
