// Writes one complete HTML file per language from the client template and the server bundle.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const serverDir = new URL('../dist-ssr/', import.meta.url);

const { languages, localePath, renderPage } = await import(new URL('entry-server.js', serverDir).href);
const template = await readFile(new URL('index.html', dist), 'utf8');

for (const lang of languages) {
  const dir = new URL(`.${localePath(lang)}`, dist);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL('index.html', dir), renderPage(template, lang));
}

await rm(serverDir, { recursive: true, force: true });
