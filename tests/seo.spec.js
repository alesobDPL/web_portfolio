import { test, expect } from './fixtures.js';

const SITE = 'https://www.alejandrosobarzo.cl';

const pages = [
  {
    path: '/',
    lang: 'en',
    title: 'Alejandro Sobarzo · Full-stack developer',
    description:
      'Full-stack developer in Chile. Five complete products with public source code, three of them live: Ticketera, Rastro, FlowDesk, DocSense and PhoneCaseMaker.',
    heading: 'Selected work',
    statement:
      'I build complete products, from the data model and the API to the interface and the deploy. The code is public, and three of them are live for you to try.',
    about: 'I work across the stack and I care about finishing: tests, documentation and code anyone can read.',
    jobTitle: 'Full-stack developer',
    rag: 'RAG with citations',
    locale: 'en_US',
    alternateLocale: 'es_CL',
    image: `${SITE}/og.png`,
  },
  {
    path: '/es/',
    lang: 'es',
    title: 'Alejandro Sobarzo · Desarrollador full stack',
    description:
      'Desarrollador full stack en Chile. Cinco productos completos con código público, tres de ellos en línea: Ticketera, Rastro, FlowDesk, DocSense y PhoneCaseMaker.',
    heading: 'Proyectos',
    statement:
      'Construyo productos completos, desde el modelo de datos y la API hasta la interfaz y el despliegue. El código es público y tres están en línea para que los pruebes.',
    about: 'Trabajo en todo el stack y me importa terminar: pruebas, documentación y código que cualquiera pueda leer.',
    jobTitle: 'Desarrollador full stack',
    rag: 'RAG con citas',
    locale: 'es_CL',
    alternateLocale: 'en_US',
    image: `${SITE}/og-es.png`,
  },
];

const CONTENT_TYPES = {
  js: 'javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  png: 'image/png',
  webp: 'image/webp',
  woff2: 'font/woff2',
};

// Everything here reads the HTTP response as a crawler gets it.
test.use({ javaScriptEnabled: false });

for (const expected of pages) {
  test.describe(expected.path, () => {
    test('arrives complete and in its language', async ({ page, problems }) => {
      const response = await page.goto(expected.path);

      expect(await response.text()).not.toMatch(/%lang%|<!--head-->|<!--app-->/);
      await expect(page.locator('html')).toHaveAttribute('lang', expected.lang);
      await expect(page.getByRole('heading', { level: 3 })).toHaveText([
        'Ticketera',
        'Rastro',
        'FlowDesk',
        'DocSense',
        'PhoneCaseMaker',
      ]);
      await expect(page.locator('#work-title')).toHaveText(expected.heading);
      await expect(page.getByText(expected.statement, { exact: true })).toBeVisible();
      await expect(page.getByText(expected.about, { exact: true })).toBeVisible();
      await expect(page.locator('#stack li').filter({ hasText: /^RAG / })).toHaveText(expected.rag);
      await expect(page.getByRole('contentinfo')).toContainText(`© ${new Date().getFullYear()}`);
      expect(problems).toEqual([]);
    });

    test('has its own head', async ({ page, problems }) => {
      await page.goto(expected.path);
      const meta = (selector) => page.locator(`meta[${selector}]`);

      await expect(page).toHaveTitle(expected.title);
      await expect(meta('name="description"')).toHaveAttribute('content', expected.description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}${expected.path}`);
      expect(
        await page
          .locator('link[rel="alternate"]')
          .evaluateAll((all) => all.map((link) => [link.hreflang, link.getAttribute('href')])),
      ).toEqual([
        ['en', `${SITE}/`],
        ['es', `${SITE}/es/`],
        ['x-default', `${SITE}/`],
      ]);

      const openGraph = {
        type: 'website',
        url: `${SITE}${expected.path}`,
        title: expected.title,
        description: expected.description,
        image: expected.image,
        'image:width': '1200',
        'image:height': '630',
        locale: expected.locale,
        'locale:alternate': expected.alternateLocale,
      };
      for (const [property, content] of Object.entries(openGraph)) {
        await expect(meta(`property="og:${property}"`)).toHaveAttribute('content', content);
      }
      await expect(meta('name="twitter:card"')).toHaveAttribute('content', 'summary_large_image');

      const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
      expect(JSON.parse(jsonLd)).toEqual({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'Alejandro Sobarzo',
        url: `${SITE}/`,
        jobTitle: expected.jobTitle,
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad del Bío-Bío' },
        address: { '@type': 'PostalAddress', addressCountry: 'CL' },
        sameAs: ['https://github.com/alesobDPL', 'https://www.linkedin.com/in/matsob'],
      });
      expect(problems).toEqual([]);
    });

    test('links only to local files that exist', async ({ page, request, problems }) => {
      await page.goto(expected.path);
      const urls = await page.evaluate(() =>
        [...document.querySelectorAll('[src], [href], meta[property="og:image"]')].map(
          (el) => el.getAttribute('src') ?? el.getAttribute('href') ?? el.content,
        ),
      );
      expect(urls.filter((url) => !/^(#|\/|https:)/.test(url))).toEqual([]);

      const local = new Set(urls.map((url) => url.replace(SITE, '')).filter((url) => url.startsWith('/')));
      // Script, stylesheet, preloaded font and the four screenshots.
      expect([...local].filter((url) => url.startsWith('/assets/')).length).toBeGreaterThanOrEqual(7);

      for (const url of local) {
        const response = await request.get(url);
        const extension = url.match(/\.(\w+)$/)?.[1];
        expect(response.status(), url).toBe(200);
        expect(response.headers()['content-type'], url).toContain(
          extension ? CONTENT_TYPES[extension] : 'text/html',
        );
      }

      // A preload of a file the stylesheet does not ask for would download the font twice.
      const font = await page.locator('link[rel="preload"][as="font"]').getAttribute('href');
      const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
      expect(await (await request.get(stylesheet)).text()).toContain(font);
      expect(problems).toEqual([]);
    });
  });
}

test('Stripe is listed under Backend', async ({ page, problems }) => {
  await page.goto('/');
  const group = (name) => page.locator('#stack dl > div').filter({ has: page.getByText(name, { exact: true }) });

  await expect(group('Backend')).toContainText('Stripe');
  await expect(group('Testing & delivery')).not.toContainText('Stripe');
  expect(problems).toEqual([]);
});

test('what does not exist answers 404', async ({ request, problems }) => {
  expect((await request.get('/missing.png')).status()).toBe(404);
  expect((await request.get('/missing/')).status()).toBe(404);
  expect(problems).toEqual([]);
});

test('the sitemap lists both URLs with their alternates', async ({ request, problems }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();

  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])).toEqual([`${SITE}/`, `${SITE}/es/`]);
  for (const [hreflang, href] of [
    ['en', `${SITE}/`],
    ['es', `${SITE}/es/`],
    ['x-default', `${SITE}/`],
  ]) {
    const link = `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`;
    expect(sitemap.split(link)).toHaveLength(3);
  }
  expect(problems).toEqual([]);
});

test('each language has its own 1200x630 social image', async ({ request, problems }) => {
  const images = [];
  for (const { image } of pages) {
    const url = image.replace(SITE, '');
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(response.headers()['content-type'], url).toBe('image/png');
    const png = await response.body();
    expect(png.toString('latin1', 0, 8), url).toBe('\x89PNG\r\n\x1a\n');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)], url).toEqual([1200, 630]);
    images.push(png);
  }

  expect(images[0].equals(images[1])).toBe(false);
  expect(problems).toEqual([]);
});

test('the iOS icon is an opaque 180 px square', async ({ request, problems }) => {
  const png = await (await request.get('/apple-touch-icon.png')).body();

  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
  expect(png[25]).toBe(2); // Truecolour, without an alpha channel.
  expect(png.includes('tRNS')).toBe(false);
  expect(problems).toEqual([]);
});
