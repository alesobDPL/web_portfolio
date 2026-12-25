// Captures the social images from the built site. Run it with `npm run og`, which builds first.
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const images = [
  { path: '/', file: 'public/og.png' },
  { path: '/es/', file: 'public/og-es.png' },
];

// Port 0 takes any free one, so a running dev or preview server does not matter.
const server = await preview({ root, preview: { port: 0, host: '127.0.0.1' } });
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });

  for (const { path, file } of images) {
    const url = new URL(path, server.resolvedUrls.local[0]).href;
    const response = await page.goto(url, { waitUntil: 'networkidle' });
    if (!response.ok()) throw new Error(`${url} answered ${response.status()}`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      // Lazy images are asked for now; decode() resolves once one can be painted.
      await Promise.all(
        [...document.images].map((image) => {
          image.loading = 'eager';
          return image.decode();
        })
      );
    });
    await page.screenshot({ path: fileURLToPath(new URL(`../${file}`, import.meta.url)) });
    console.log(`Wrote ${file}`);
  }
} finally {
  await browser?.close();
  await server.close();
}
